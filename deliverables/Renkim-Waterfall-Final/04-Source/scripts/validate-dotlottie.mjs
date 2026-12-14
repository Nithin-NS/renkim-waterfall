import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { layouts, webExportDir } from './export-lottie.mjs'
import { previewUrl } from './export-static.mjs'
import { equivalentRamp } from './image-comparison.mjs'

const evidence = 'deliverables/.export-work/evidence'
const dist = resolve('node_modules/@lottiefiles/dotlottie-web/dist')
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
const results = []
await mkdir(evidence, { recursive: true })
try {
  for (const { name, width, height } of layouts) {
    const page = await browser.newPage({ viewport: { width, height } })
    try {
      const asset = `${webExportDir}/renkim-cascade-${name}.lottie`
      const bytes = await readFile(asset)
      const crop = JSON.parse(await readFile(`${webExportDir}/${name}-crop.json`, 'utf8'))
      await page.route('**/__renkim_validation/index.js', route => route.fulfill({ path: resolve(dist, 'index.js'), contentType: 'text/javascript' }))
      await page.route('**/__renkim_validation/dotlottie-player.wasm', route => route.fulfill({ path: resolve(dist, 'dotlottie-player.wasm'), contentType: 'application/wasm' }))
      await page.goto(new URL(`?view=motion&size=${name}`, previewUrl).href)
      await page.waitForFunction(() => window.renkimMotion)
      await page.evaluate(() => document.fonts.ready)
      await page.addStyleTag({ content: 'html,body,.motion-review{background:transparent!important}' })
      const input = await page.locator('#customer-input text').first().boundingBox()
      const label = {
        left: Math.floor(input.x - crop.x), top: Math.floor(input.y - crop.y),
        width: Math.floor(input.width), height: Math.floor(input.height),
      }
      await page.evaluate(async ({ crop, bytes }) => {
        const { DotLottie } = await import('/__renkim_validation/index.js')
        DotLottie.setWasmUrl(new URL('/__renkim_validation/dotlottie-player.wasm', location.href).href)
        const canvas = document.createElement('canvas')
        canvas.id = 'dotlottie-proof'
        canvas.width = crop.width
        canvas.height = crop.height
        canvas.style.cssText = `position:absolute;left:${crop.x}px;top:${crop.y}px;width:${crop.width}px;height:${crop.height}px;visibility:hidden`
        document.body.append(canvas)
        window.dotProof = new DotLottie({ canvas, data: Uint8Array.from(bytes).buffer, autoplay: false, loop: true, renderConfig: { autoResize: false, devicePixelRatio: 1 } })
        await new Promise((resolve, reject) => {
          if (window.dotProof.isLoaded) resolve()
          window.dotProof.addEventListener('load', resolve)
          window.dotProof.addEventListener('loadError', event => reject(event.error))
        })
      }, { crop, bytes: [...bytes] })
      const frames = []
      const samples = []
      for (const frame of [0, 118, 225, 299]) {
        await page.evaluate(frame => {
          document.querySelector('.motion-review').style.visibility = 'visible'
          document.querySelector('#dotlottie-proof').style.visibility = 'hidden'
          window.renkimMotion.seek(frame * 1000 / 30)
        }, frame)
        const original = await page.screenshot({ clip: crop, omitBackground: true })
        await page.evaluate(frame => {
          document.querySelector('.motion-review').style.visibility = 'hidden'
          document.querySelector('#dotlottie-proof').style.visibility = 'visible'
          window.dotProof.setFrame(frame)
        }, frame)
        const output = await page.screenshot({ clip: crop, omitBackground: true })
        frames.push(output)
        const pair = [original, output]
        const raw = images => Promise.all(images.map(image => sharp(image).ensureAlpha().raw().toBuffer()))
        const metrics = equivalentRamp(...await raw(pair))
        const text = await Promise.all(pair.map(image => sharp(image).extract(label).ensureAlpha().raw().toBuffer()))
        const textMetrics = equivalentRamp(...text)
        samples.push({ frame, ...metrics, labelOverlap: textMetrics.overlap })
      }
      await writeFile(`${evidence}/dotlottie-${name}-sample.png`, frames[1])
      const seam = equivalentRamp(...await Promise.all([frames[0], frames.at(-1)].map(image => sharp(image).ensureAlpha().raw().toBuffer())))
      const frameCount = await page.evaluate(() => window.dotProof.totalFrames)
      const passed = Math.abs(frameCount - 300) <= 1 &&
        samples.every(frame => frame.mae < 2.5 && frame.overlap > .78 && frame.labelOverlap > .7) &&
        seam.mae < .05 && !frames[0].equals(frames[1])
      results.push({ name, passed, frameCount, samples, seam, bytes: bytes.length })
      console.log(`${name} dotLottie official player: ${passed ? 'passed' : 'did not meet visual parity'} (label overlap ${samples[0].labelOverlap.toFixed(3)})`)
    } catch (error) {
      results.push({ name, passed: false, error: error.message })
      console.log(`${name} dotLottie could not be validated: ${error.message}`)
    } finally {
      await page.close()
    }
  }
  await writeFile(`${evidence}/dotlottie-validation.json`, JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
