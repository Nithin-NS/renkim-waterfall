import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const ffmpeg = process.env.RENKIM_FFMPEG ?? 'ffmpeg'
const folder = 'deliverables/.export-work'
const results = []
async function exists(path) {
  try { return (await stat(path)).isFile() } catch (error) { if (error.code === 'ENOENT') return false; throw error }
}
for (const [name, width, height, alpha, optional] of [
  ['renkim-cascade-1080p.mp4', 1920, 1080, false, false],
  ['renkim-cascade-4k.mp4', 3840, 2160, false, true],
  ['renkim-cascade-transparent.webm', 1920, 1080, true, true],
]) {
  const file = `${folder}/video/${name}`
  if (optional && !await exists(file)) continue
  const decoder = alpha ? ['-c:v', 'libvpx-vp9'] : []
  const decoded = spawnSync(ffmpeg, ['-hide_banner', ...decoder, '-i', file, '-f', 'null', '-'], { encoding: 'utf8' })
  assert.equal(decoded.status, 0, `Could not decode ${name}`)
  assert.match(decoded.stderr, /Duration: 00:00:10\.00,/)
  assert.match(decoded.stderr, new RegExp(`Video: ${alpha ? 'vp9' : 'h264'}[^\\r\\n]*${width}x${height}[^\\r\\n]*30 fps`))
  assert.match(decoded.stderr, /frame=\s*300\s/)
  assert(!/Stream #\S+: Audio/.test(decoded.stderr), `Unexpected audio in ${name}`)
  if (alpha) {
    const first = spawnSync(ffmpeg, ['-v', 'error', ...decoder, '-i', file, '-vf', 'alphaextract', '-frames:v', '1', '-f', 'rawvideo', '-'], { maxBuffer: 4_000_000 })
    assert(first.status === 0 && first.stdout[0] === 0 && first.stdout.includes(255), 'Expected transparent corners and opaque artwork')
  }
  if (!alpha) {
    const seam = spawnSync(ffmpeg, ['-hide_banner', '-i', file, '-filter_complex',
      '[0:v]split[a][b];[a]trim=start_frame=0:end_frame=1,setpts=PTS-STARTPTS[first];[b]trim=start_frame=299:end_frame=300,setpts=PTS-STARTPTS[last];[first][last]ssim',
      '-frames:v', '1', '-f', 'null', '-'], { encoding: 'utf8' })
    const similarity = Number(seam.stderr.match(/All:([\d.]+)/)?.[1])
    assert(similarity > .995, `Decoded seam differs in ${name}`)
    results.push({ name, width, height, fps: 30, frames: 300, durationMs: 10_000, alpha, seamSsim: similarity })
  } else {
    results.push({ name, width, height, fps: 30, frames: 300, durationMs: 10_000, alpha })
  }
}
const gif = 'renkim-cascade-preview.gif'
const gifFile = `${folder}/video/${gif}`
if (await exists(gifFile)) {
  const { width, pageHeight: height, delay, pages, loop } = await sharp(gifFile, { animated: true }).metadata()
  const durationMs = delay.reduce((sum, ms) => sum + ms, 0)
  assert(width === 720 && height === 405 && pages === 150 && loop === 0 && Math.abs(durationMs - 10000) <= 20)
  results.push({ name: gif, width, height, frames: pages, nominalFps: 15, durationMs, loop: 'continuous' })
}
await mkdir(`${folder}/evidence`, { recursive: true })
await writeFile(`${folder}/evidence/media-validation.json`, JSON.stringify(results, null, 2))
console.log(results)
