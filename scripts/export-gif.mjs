import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import sharp from 'sharp'

const ffmpeg = process.env.RENKIM_FFMPEG ?? 'ffmpeg'
const folder = 'deliverables/.export-work/video'
const source = `${folder}/renkim-cascade-1080p.mp4`
const target = `${folder}/renkim-cascade-preview.gif`
const encoded = spawnSync(ffmpeg, [
  '-nostdin', '-hide_banner', '-loglevel', 'error', '-y', '-i', source, '-an',
  '-filter_complex', 'fps=15,scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=3',
  '-loop', '0', target,
], { stdio: 'inherit', windowsHide: true })
assert.equal(encoded.status, 0, 'Expected a GIF encoder exit code of zero')
const metadata = await sharp(target, { animated: true }).metadata()
assert.equal(metadata.width, 720)
assert.equal(metadata.pages, 150)
assert.equal(metadata.loop, 0)
const total = metadata.delay.reduce((sum, ms) => sum + ms, 0)
assert(Math.abs(total - 10_000) <= 20, 'GIF timing must be within one GIF tick of 10 seconds')
console.log(`Verified GIF: ${metadata.width}×${metadata.pageHeight}, ${metadata.pages} frames, ${total} ms, continuous loop`)
