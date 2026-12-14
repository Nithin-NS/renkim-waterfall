import { chromium } from 'playwright'
import { mkdir, readdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const base = process.env.RENKIM_PREVIEW_URL ?? 'http://localhost:5173'
const folder = 'docs/reference-frames'
await mkdir(folder, { recursive: true })
const files = await readdir('references')
for (const [index, name] of files.filter(name => /\.(png|webp)$/i.test(name)).entries()) {
  await sharp(`references/${name}`).resize(540, 180, { fit: 'inside' }).png().toFile(`${folder}/logo-${index + 1}.png`)
}

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage()
  await page.goto(base)
  for (const name of files.filter(name => name.endsWith('.mp4')).sort((a, b) => a.at(-5).localeCompare(b.at(-5)))) {
    const { duration, width, height, frames } = await page.evaluate(async url => {
      const video = document.createElement('video')
      const loaded = new Promise((resolve, reject) => {
        video.addEventListener('loadeddata', resolve, { once: true })
        video.addEventListener('error', () => reject(new Error(video.error?.message)), { once: true })
      })
      video.muted = true
      video.src = url
      await loaded
      const canvas = document.createElement('canvas')
      canvas.width = 436
      canvas.height = Math.round(436 * video.videoHeight / video.videoWidth)
      const context = canvas.getContext('2d')
      const frames = []
      for (const fraction of [.015, .18, .36, .54, .72, .98]) {
        const time = video.duration * fraction
        await new Promise(resolve => {
          video.addEventListener('seeked', resolve, { once: true })
          video.currentTime = time
        })
        context.drawImage(video, 0, 0, canvas.width, canvas.height)
        frames.push({ time, image: canvas.toDataURL('image/png').split(',')[1] })
      }
      return { duration: video.duration, width: video.videoWidth, height: video.videoHeight, frames }
    }, `${base}/references/${encodeURIComponent(name)}`)
    const number = name.at(-5)
    const tiles = await Promise.all(frames.map(({ image }) => sharp(Buffer.from(image, 'base64')).extend({
      top: 3, bottom: 3, left: 3, right: 3, background: '#fff',
    }).png().toBuffer()))
    const tileHeight = Math.round(436 * height / width) + 6
    await sharp({ create: { width: 1326, height: tileHeight * 2, channels: 3, background: '#fff' } })
      .composite(tiles.map((input, i) => ({ input, left: i % 3 * 442, top: Math.floor(i / 3) * tileHeight })))
      .png().toFile(`${folder}/inspo-${number}.png`)
    await writeFile(`${folder}/inspo-${number}.json`, JSON.stringify({ name, duration, width, height, timestamps: frames.map(frame => frame.time) }, null, 2))
    console.log(name, duration, width, height)
  }
} finally {
  await browser.close()
}
