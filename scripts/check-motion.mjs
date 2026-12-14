import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import sharp from 'sharp'
import { previewUrl } from './export-static.mjs'

const reviewDir = 'deliverables/motion-review'
const beats = [
  [0, 'Rest'],
  [460, 'Intake'],
  [840, 'Selector'],
  [1290, 'Email'],
  [3950, 'SMS / MMS'],
  [6540, 'Print & mail'],
  [7530, 'Reporting'],
  [9000, 'Outcomes'],
  [9966.666667, 'Settled'],
]
await mkdir(reviewDir, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })

async function region(page, ms) {
  await page.evaluate(async time => {
    window.renkimMotion.seek(time)
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  }, ms)
  return page.screenshot()
}

async function samePixels(a, b) {
  if (a.equals(b)) return true
  const [first, second] = await Promise.all([a, b].map(image => sharp(image).raw().toBuffer()))
  if (first.equals(second)) return true
  let changed = 0
  let error = 0
  for (let i = 0; i < first.length; i++) {
    const difference = Math.abs(first[i] - second[i])
    changed += Number(difference > 0)
    error += difference
  }
  // Chromium can rasterize the same SVG state with small antialiasing differences after a seek.
  const meanError = error / first.length
  console.log(`Repeat raster: ${changed} of ${first.length} samples differ, mean error ${meanError.toFixed(4)}/255`)
  return changed <= first.length * .002 && meanError < .07
}

async function filmstrip(frames, mobile) {
  const columns = 3
  const width = mobile ? 260 : 480
  const height = mobile ? 552 : 300
  const overlays = await Promise.all(frames.map(async (input, index) => {
    const raster = await sharp(input).resize(width, height - 28, { fit: 'contain', background: '#f4f8fb' }).png().toBuffer()
    const [ms, label] = beats[index]
    const caption = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28"><rect width="100%" height="100%" fill="#fff"/><text x="12" y="19" font-family="Arial" font-size="13" fill="#152c42">${(ms / 1000).toFixed(2)} s  ${label.replaceAll('&', '&amp;')}</text></svg>`)
    const left = index % columns * width
    const top = Math.floor(index / columns) * height
    return [{ input: caption, left, top }, { input: raster, left, top: top + 28 }]
  }))
  await sharp({ create: { width: width * columns, height: height * 3, channels: 4, background: '#fff' } })
    .composite(overlays.flat()).png().toFile(`${reviewDir}/${mobile ? 'mobile' : 'desktop'}-filmstrip.png`)
}

try {
  const errors = []
  for (const mobile of [false, true]) {
    const page = await browser.newPage({ viewport: mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 } })
    page.on('pageerror', error => errors.push(error.message))
    await page.goto(new URL(`?view=motion${mobile ? '&size=mobile' : ''}`, previewUrl).href)
    await page.waitForFunction(() => window.renkimMotion?.duration === 10_000)
    await page.evaluate(() => document.fonts.ready)
    const frames = []
    const states = []
    const paintedMarkup = () => page.locator('.motion-review').evaluate(element =>
      JSON.stringify(Array.from(element.querySelectorAll('*'), node => [
        node.tagName,
        node.getAttributeNames().sort().map(name => [name, node.getAttribute(name)]),
      ])),
    )
    for (const [ms] of beats) {
      frames.push(await region(page, ms))
      states.push(await paintedMarkup())
    }
    assert(!frames[0].equals(frames[1]), 'The intake frame should differ from rest')
    assert(!frames[3].equals(frames[4]), 'Email and SMS/MMS should have independent states')
    assert(!frames[4].equals(frames[5]), 'SMS/MMS and print/mail should have independent states')
    assert(!frames[7].equals(frames[8]), 'The outcomes should settle before loop reset')
    assert(states[0] === states[8], 'The final frame should have identical artwork state to frame zero')
    assert(await samePixels(frames[0], frames[8]), 'The final encoded frame should match frame zero')
    for (const edge of [10_000, 1000 / 30]) {
      const settled = await region(page, edge)
      assert(await paintedMarkup() === states[0], `The artwork state at ${edge} ms must match frame zero`)
      assert(await samePixels(frames[0], settled), `The painted frame at ${edge} ms must match frame zero`)
    }
    for (const [index, channel] of [[3, 'email'], [4, 'messaging'], [5, 'print-mail']]) {
      const repeat = await region(page, beats[index][0])
      assert((await paintedMarkup()) === states[index], `Seeking backwards changed SVG state for ${channel} at ${mobile ? 'mobile' : 'desktop'} size`)
      assert(await samePixels(frames[index], repeat), `Seeking backwards changed pixels for ${channel} at ${mobile ? 'mobile' : 'desktop'} size`)
      const routes = await page.locator('[id$="-route-guide"]').evaluateAll(paths => paths.map(path => ({
        id: path.id, width: Number(path.getAttribute('stroke-width')),
      })))
      assert.deepEqual(routes.filter(route => route.width > 2).map(route => route.id), [`${channel}-route-guide`])
      assert(Number(await page.locator('#motion-dispatch').getAttribute('opacity')) > 0, 'A chosen route should carry a packet')
    }
    assert(Number(await page.locator('.cascade-art').evaluate(svg => svg.getBoundingClientRect().right)) <= (mobile ? 390 : 1440))
    await filmstrip(frames, mobile)
    await page.close()
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(new URL('?view=studio', previewUrl).href)
  const slider = page.getByRole('slider', { name: 'Timeline' })
  await slider.fill('3950')
  await expect(slider).toHaveValue('3950')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('3951')
  await expect(page.locator('#messaging-route-guide')).toHaveAttribute('stroke-width', '2.400')
  await page.getByLabel('Speed', { exact: true }).selectOption('2')
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(4100)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  const paused = await slider.inputValue()
  await page.waitForTimeout(100)
  await expect(slider).toHaveValue(paused)
  await page.getByRole('button', { name: 'Replay' }).click()
  await expect.poll(async () => Number(await slider.inputValue())).toBeLessThan(1500)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  await page.getByLabel('Vector artwork').selectOption('engine')
  await expect(slider).toHaveCount(0)
  await page.getByLabel('Vector artwork').selectOption('master')
  await expect(slider).toHaveValue('0')
  await page.getByText('Mobile', { exact: true }).click()
  await slider.fill('6540')
  await expect(page.locator('#print-mail-route-guide')).toHaveAttribute('stroke-width', '2.400')
  await page.getByText('Desktop', { exact: true }).click()
  await slider.fill('3950')
  await page.screenshot({ path: `${reviewDir}/studio.png`, fullPage: true })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeDisabled()
  await expect(slider).toHaveValue('0')
  await slider.fill('1290')
  await expect(slider).toHaveValue('1290')
  const preference = page.getByLabel('Animation playback preference')
  await expect(preference).toHaveValue('system')
  await preference.selectOption('allow')
  await expect(slider).toHaveValue('1290')
  await page.getByRole('button', { name: 'Play animation' }).click()
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(1450)
  await preference.selectOption('system')
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeDisabled()
  await expect(slider).toHaveValue('0')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.getByRole('button', { name: 'Play animation' })).toBeEnabled()
  await expect(slider).toHaveValue('0')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(previewUrl)
  await expect(page.getByRole('button', { name: 'Pause animation' })).toHaveCount(0)
  const before = await page.locator('.cascade-art').screenshot()
  await page.waitForTimeout(520)
  assert(before.equals(await page.locator('.cascade-art').screenshot()), 'Reduced motion must hold the composition still')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(previewUrl)
  await expect(page.locator('.hero-figure')).toBeVisible()
  await expect.poll(async () => Number(await page.locator('#motion-intake').getAttribute('opacity'))).toBeGreaterThan(0)
  assert.deepEqual(errors, [])
  console.log('Motion passed: three exclusive routes, out-of-order seeks, loop seam, desktop/mobile, studio controls, and reduced motion.')
} finally {
  await browser.close()
}
