import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, rename, unlink } from 'node:fs/promises'
import { dirname } from 'node:path'
import { chromium } from 'playwright'
import { previewUrl } from './export-static.mjs'

const ffmpeg = process.env.RENKIM_FFMPEG ?? 'ffmpeg'
const profiles = {
  preview: { output: 'deliverables/renkim-motion-preview.mp4', scale: 1 },
  '1080p': { output: 'deliverables/.export-work/video/renkim-cascade-1080p.mp4', scale: 1 },
  '4k': { output: 'deliverables/.export-work/video/renkim-cascade-4k.mp4', scale: 2 },
  webm: { output: 'deliverables/.export-work/video/renkim-cascade-transparent.webm', scale: 1, transparent: true },
  homepage: { output: 'deliverables/homepage-review/homepage-autoplay.mp4', scale: 1, homepage: true },
}
const profile = profiles[process.argv[2] ?? 'preview']
if (!profile) throw new Error(`Choose export profile: ${Object.keys(profiles).join(', ')}`)
const { output, scale, transparent, homepage } = profile
const partial = output.replace(/\.(mp4|webm)$/, '.partial.$1')
const codec = transparent ? 'libvpx-vp9' : 'libx264'
const fps = 30
const frameCount = 300
const config = spawnSync(ffmpeg, ['-hide_banner', '-encoders'], { encoding: 'utf8' })
if (config.error || config.status !== 0 || !config.stdout.includes(codec)) {
  throw new Error(`Set RENKIM_FFMPEG to an FFmpeg executable with the ${codec} encoder.`)
}

await mkdir(dirname(output), { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
let encoder
try {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: scale })
  if (homepage) {
    const epoch = Date.now()
    await page.clock.install({ time: epoch })
    await page.clock.pauseAt(epoch + 1000)
    await page.goto(previewUrl)
    await page.locator('.hero-figure .cascade-art').waitFor()
  } else {
    await page.goto(new URL('?view=motion', previewUrl).href)
    await page.waitForFunction(() => window.renkimMotion?.duration === 10_000)
  }
  await page.evaluate(() => document.fonts.ready)
  if (transparent) await page.addStyleTag({ content: 'html, body, .motion-review { background: transparent !important; }' })
  const encoding = transparent
    ? ['-c:v', codec, '-crf', '21', '-b:v', '0', '-deadline', 'good', '-cpu-used', '3', '-pix_fmt', 'yuva420p', '-auto-alt-ref', '0']
    : ['-c:v', codec, '-preset', 'fast', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
  encoder = spawn(ffmpeg, [
    '-nostdin', '-hide_banner', '-loglevel', 'warning', '-y',
    '-f', 'image2pipe', '-framerate', String(fps), '-vcodec', 'png', '-i', 'pipe:0',
    '-an', ...encoding, '-frames:v', String(frameCount), partial,
  ], { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true })
  let inputError
  encoder.stdin.on('error', error => { inputError = error })
  const closed = once(encoder, 'close')
  for (let frame = 0; frame < frameCount; frame++) {
    if (homepage) {
      if (frame > 0) await page.clock.runFor(Math.round(frame * 1000 / fps) - Math.round((frame - 1) * 1000 / fps))
    } else {
      await page.evaluate(ms => window.renkimMotion.seek(ms), frame * 1000 / fps)
    }
    const pixels = await page.screenshot({ type: 'png', omitBackground: Boolean(transparent) })
    if (inputError) throw inputError
    if (!encoder.stdin.write(pixels)) await Promise.race([
      once(encoder.stdin, 'drain'),
      closed.then(([code]) => { throw new Error(`FFmpeg exited during frame input (${code})`) }),
    ])
    if ((frame + 1) % 60 === 0) console.log(`Rendered ${frame + 1}/${frameCount} frames`)
  }
  encoder.stdin.end()
  const [status] = await closed
  assert.equal(status, 0, 'FFmpeg could not encode the review MP4')
  const decoded = spawnSync(ffmpeg, ['-hide_banner', ...(transparent ? ['-c:v', codec] : []), '-i', partial, '-map', '0:v:0', '-f', 'null', '-'], { encoding: 'utf8' })
  assert.equal(decoded.status, 0, 'FFmpeg could not decode the review MP4')
  assert.match(decoded.stderr, /Duration: 00:00:10\.00,/, 'Expected a 10-second container duration')
  const dimensions = `${1920 * scale}x${1080 * scale}`
  assert.match(decoded.stderr, new RegExp(`Video: ${transparent ? 'vp9' : 'h264'}[^\\r\\n]*${dimensions}[^\\r\\n]*30 fps`))
  if (transparent) {
    assert.match(decoded.stderr, /yuva420p/)
    const alphas = spawnSync(ffmpeg, ['-v', 'error', '-c:v', codec, '-i', partial, '-vf', 'alphaextract', '-frames:v', '1', '-f', 'rawvideo', '-'], { maxBuffer: 4_000_000 })
    assert(alphas.status === 0 && alphas.stdout[0] === 0 && alphas.stdout.includes(255), `Expected alpha ranging from transparent to opaque (decoder status ${alphas.status}, first alpha ${alphas.stdout[0]})`)
  }
  assert.match(decoded.stderr, /frame=\s*300\s/, 'Expected 300 decodable frames')
  assert(!/Stream #\S+: Audio:/.test(decoded.stderr), 'Expected a silent preview')
  await rename(partial, output)
  console.log(`Verified ${output}: 300 frames, 30 fps, 10.00 s, ${dimensions}, ${codec}, no audio`)
} finally {
  if (encoder && encoder.exitCode === null && encoder.signalCode === null) {
    const stopped = once(encoder, 'close')
    encoder.kill()
    await stopped
  }
  await unlink(partial).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  await browser.close()
}
