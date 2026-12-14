import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { chromium } from 'playwright'
import { exportStatic, previewUrl } from './export-static.mjs'

const browser = await chromium.launch({ channel: 'chrome' })
const output = 'deliverables'
await mkdir(output, { recursive: true })

try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))

  if (process.argv.includes('--export')) await exportStatic(page)

  for (const width of [320, 375, 390, 768, 1024, 1280, 1440, 1920]) {
    const height = width < 720 ? 844 : width === 1280 ? 800 : width === 1920 ? 1080 : 900
    await page.setViewportSize({ width, height })
    await page.goto(previewUrl)
    await page.locator('.cascade-art').waitFor()
    await page.evaluate(() => document.fonts.ready)
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: `${output}/homepage-${width === 390 ? 'mobile' : 'desktop'}.png`, fullPage: true })
    }
    if (process.argv.includes('--review') && [375, 1280, 1440, 1920].includes(width)) {
      await mkdir('docs/design-captures', { recursive: true })
      await page.screenshot({ path: `docs/design-captures/viewport-${width}.png`, fullPage: width === 375 })
    }
    const metrics = await page.evaluate(() => {
      const svg = document.querySelector('.cascade-art')
      const figure = svg.getBoundingClientRect()
      const layout = svg.viewBox.baseVal
      const bounds = svg.getBBox()
      const labels = Array.from(svg.querySelectorAll('text')).map(text => {
        const { height } = text.getBoundingClientRect()
        return { text: text.textContent, height }
      })
      const heading = document.querySelector('#hero-title')
      return {
        pageWidth: document.documentElement.scrollWidth,
        artInside: figure.left >= 0 && figure.right <= innerWidth,
        bounds: [bounds.x, bounds.y, bounds.width, bounds.height],
        viewBox: [layout.x, layout.y, layout.width, layout.height],
        svgInside: bounds.x >= layout.x - 1 && bounds.y >= layout.y - 1 &&
          bounds.x + bounds.width <= layout.x + layout.width + 1 &&
          bounds.y + bounds.height <= layout.y + layout.height + 1,
        labels,
        ctaBottom: document.querySelector('.hero-actions').getBoundingClientRect().bottom,
        headlineLines: heading.getBoundingClientRect().height / parseFloat(getComputedStyle(heading).lineHeight),
      }
    })
    assert(metrics.pageWidth <= width && metrics.artInside, `Page overflows at ${width}px`)
    assert(metrics.svgInside, `SVG viewBox crops geometry at ${width}px: ${metrics.bounds} outside ${metrics.viewBox}`)
    assert(metrics.labels.every(label => label.height >= 9), `Small artwork label at ${width}px`)
    assert.equal(await page.locator('#email-confirmation path').count(), 1, 'The selected route must have a delivery receipt')
    assert.equal(await page.locator('#messaging-confirmation path, #print-mail-confirmation path').count(), 0,
      'Alternative routes must not show completed deliveries')
    assert(await page.locator('.renkim-logo img').evaluate(image => image.naturalWidth > 0), 'Brand logo did not load')
    if (width >= 1024) assert(metrics.ctaBottom < 800, `CTA is below the fold at ${width}px`)
    if (width >= 1280) assert(metrics.headlineLines <= 4.1, `Desktop hero heading is too tall at ${width}px`)
    if (width === 390) {
      await page.getByRole('button', { name: 'Open menu' }).focus()
      await page.keyboard.press('Enter')
      assert(await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible())
      await page.keyboard.press('Escape')
      assert(!await page.getByRole('navigation', { name: 'Mobile navigation' }).isVisible())
    }
    console.log(`${width}px passed (smallest artwork label: ${Math.min(...metrics.labels.map(label => label.height)).toFixed(1)}px bounding height)`)
  }

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(new URL('?view=studio', previewUrl).href)
  await page.getByRole('heading', { name: 'Artwork studio' }).waitFor()
  await page.screenshot({ path: `${output}/artwork-studio.png`, fullPage: true })
  await page.getByText('Mobile', { exact: true }).click()
  assert.match(await page.locator('.cascade-art').getAttribute('viewBox'), /352 506/)
  await page.getByLabel('Background', { exact: true }).selectOption('white')
  assert.equal(await page.locator('.studio-canvas').getAttribute('data-background'), 'white')
  await page.getByLabel('Vector artwork').selectOption('engine')
  assert(await page.getByRole('img', { name: 'Intelligence engine' }).isVisible())
  const fullscreenButton = page.getByRole('button', { name: 'Fullscreen', exact: true })
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await fullscreenButton.click()
    await page.getByRole('button', { name: 'Exit fullscreen' }).click()
    await fullscreenButton.waitFor()
  }
  const href = await page.getByRole('link', { name: 'Editable SVG' }).getAttribute('href')
  assert(href)
  const download = await page.request.get(new URL(href, previewUrl).href)
  assert(download.ok() && (await download.text()).startsWith('<svg'), 'Independent SVG download is unavailable')
  await page.setViewportSize({ width: 320, height: 740 })
  assert(await page.locator('.studio').evaluate(studio => {
    const fields = Array.from(studio.querySelectorAll('select, button, .segments'))
    return fields.every(field => field.getBoundingClientRect().right <= innerWidth)
  }), 'Studio controls overflow at 320px')
  assert.deepEqual(errors, [], 'Browser reported page errors')

  const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await fallback.goto(previewUrl)
  assert(await fallback.getByRole('heading', { name: 'Quality Print and Mail, Text, and Email Solutions' }).isVisible())
  assert(await fallback.locator('noscript img').evaluate(image => image.complete && image.naturalWidth > 0), 'Static fallback image unavailable')
  console.log('Studio controls, keyboard navigation, download, and script-free fallback passed')
} finally {
  await browser.close()
}
