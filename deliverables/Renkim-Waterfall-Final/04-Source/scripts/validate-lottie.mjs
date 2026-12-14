import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { layouts, webExportDir } from './export-lottie.mjs'
import { previewUrl } from './export-static.mjs'
import { writeZip } from './write-zip.mjs'
import { equivalentRamp } from './image-comparison.mjs'

const evidence = 'deliverables/.export-work/evidence'
const checkpoints = [0, 14, 25, 39, 118, 196, 225, 235, 270, 299]
const dotlottieFiles = []
const results = []
await mkdir(evidence, { recursive: true })

const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
try {
  for (const layout of layouts) {
    const name = layout.name
    const file = `${webExportDir}/renkim-cascade-${name}.json`
    const json = await readFile(file)
    const data = JSON.parse(json)
    const crop = JSON.parse(await readFile(`${webExportDir}/${name}-crop.json`, 'utf8'))
    assert.deepEqual([data.fr, data.ip, data.op, data.w, data.h], [30, 0, 300, crop.width, crop.height])
    assert(data.layers.some(layer => layer.ty === 5) && data.layers.some(layer => layer.ty === 4))
    assert(data.layers.every(layer => [4, 5].includes(layer.ty)) && data.assets.length === 0)
    const page = await browser.newPage({ viewport: { width: layout.width, height: layout.height } })
    const renderingErrors = []
    page.on('pageerror', error => renderingErrors.push(error.message))
    await page.goto(new URL(`?view=motion&size=${name}`, previewUrl).href)
    await page.waitForFunction(() => window.renkimMotion)
    await page.evaluate(() => document.fonts.ready)
    await page.addStyleTag({ content: 'html,body,.motion-review{background:transparent!important}' })
    await page.addScriptTag({ path: resolve('node_modules/lottie-web/build/player/lottie_light.min.js') })
    await page.evaluate(async ({ crop, data }) => {
      const host = document.createElement('div')
      host.id = 'lottie-export-validation'
      host.style.cssText = `position:absolute;left:${crop.x}px;top:${crop.y}px;width:${crop.width}px;height:${crop.height}px;visibility:hidden`
      document.body.append(host)
      window.validationPlayer = window.lottie.loadAnimation({
        container: host, renderer: 'svg', autoplay: false, loop: true, animationData: data,
        rendererSettings: { preserveAspectRatio: 'xMidYMid meet' },
      })
      await new Promise((resolve, reject) => {
        window.validationPlayer.addEventListener('DOMLoaded', resolve)
        window.validationPlayer.addEventListener('data_failed', reject)
      })
      window.validationErrors = []
      window.validationPlayer.addEventListener('error', event => window.validationErrors.push(event.nativeError?.stack ?? String(event)))
      window.validationPlayer.setSubframe(false)
    }, { crop, data })
    const comparisons = []
    const referenceFrames = []
    const renderFrames = []
    const samples = []
    for (const frame of checkpoints) {
      await page.evaluate(frame => {
        document.querySelector('.motion-review').style.visibility = 'visible'
        document.querySelector('#lottie-export-validation').style.visibility = 'hidden'
        window.renkimMotion.seek(frame * 1000 / 30)
      }, frame)
      const reference = await page.screenshot({ clip: crop, omitBackground: true })
      await page.evaluate(frame => {
        document.querySelector('.motion-review').style.visibility = 'hidden'
        document.querySelector('#lottie-export-validation').style.visibility = 'visible'
        window.validationPlayer.goToAndStop(frame, true)
      }, frame)
      const rendered = await page.screenshot({ clip: crop, omitBackground: true })
      const errors = await page.evaluate(() => window.validationErrors)
      if (errors.length || renderingErrors.length) throw new Error([...errors, ...renderingErrors].join('\n'))
      const [a, b] = await Promise.all([reference, rendered].map(file => sharp(file).ensureAlpha().raw().toBuffer()))
      assert(b.some((value, i) => i % 4 === 3 && value === 0), 'The player must have transparent pixels')
      const metrics = equivalentRamp(a, b)
      comparisons.push({ frame, ...metrics })
      referenceFrames.push(reference)
      renderFrames.push(rendered)
      if ([0, 118, 225, 299].includes(frame)) samples.push({ frame, reference, rendered })
      console.log(`${name} frame ${frame}: SVG player MAE ${metrics.mae.toFixed(2)}, foreground overlap ${metrics.overlap.toFixed(3)}`)
    }
    const tileWidth = name === 'mobile' ? 315 : 500
    const tileHeight = Math.round(tileWidth * crop.height / crop.width)
    const tiles = await Promise.all(samples.flatMap(({ reference, rendered }) => [reference, rendered]).map(file =>
      sharp(file).resize(tileWidth, tileHeight, { fit: 'fill' }).flatten({ background: '#f4f8fb' }).png().toBuffer(),
    ))
    await sharp({ create: { width: tileWidth * 2, height: tileHeight * samples.length, channels: 3, background: '#fff' } })
      .composite(tiles.map((input, index) => ({ input, left: index % 2 * tileWidth, top: Math.floor(index / 2) * tileHeight })))
      .png().toFile(`${evidence}/lottie-${name}-comparison.png`)
    assert(renderFrames.slice(1, -1).some(frame => !frame.equals(renderFrames[0])), 'Lottie rendered a static image across the timeline')
    const [first, last] = await Promise.all([renderFrames[0], renderFrames.at(-1)].map(file => sharp(file).ensureAlpha().raw().toBuffer()))
    const seam = equivalentRamp(first, last)
    assert(seam.mae < .05 && seam.overlap > .9985, `Lottie loop frames diverge: ${JSON.stringify(seam)}`)
    // Native live text is laid out character-by-character by lottie-web. At phone scale
    // its raster differences have greater weight than on the wider desktop canvas.
    const rasterTolerance = name === 'mobile' ? 3.65 : 2
    assert(comparisons.every(item => item.mae < rasterTolerance && item.overlap > .90), 'Lottie rendering differs from the approved artwork')

    const dotFile = `${webExportDir}/renkim-cascade-${name}.lottie`
    await writeZip(dotFile, [
      ['manifest.json', JSON.stringify({ version: '2', generator: 'Renkim Cascade', animations: [{ id: name }] })],
      [`a/${name}.json`, json],
    ])
    dotlottieFiles.push(dotFile)
    await page.close()
    results.push({ name, width: data.w, height: data.h, frames: data.op, bytes: json.length, player: 'lottie-web 5.13.0 SVG', seam, comparisons })
  }
  await writeFile(`${evidence}/lottie-validation.json`, JSON.stringify(results, null, 2))
  console.log(`Rendered and validated ${results.length} Lottie JSON files. Wrote ${dotlottieFiles.length} dotLottie candidates for player validation.`)
} finally {
  await browser.close()
}
