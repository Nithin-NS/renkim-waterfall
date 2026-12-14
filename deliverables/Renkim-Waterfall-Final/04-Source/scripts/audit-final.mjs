import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import sharp from 'sharp'
import { previewUrl } from './export-static.mjs'

const require = createRequire(import.meta.url)
const evidence = 'deliverables/.export-work/evidence'
const standalone = pathToFileURL(resolve('deliverables/.export-work/standalone/index.html')).href
await mkdir(evidence, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
const textContrastPairs = [
  ['Customer input and supporting labels on slate', '#415b72', '#f4f8fb'],
  ['Channel labels on slate', '#152c42', '#f4f8fb'],
  ['Engine supporting labels on its lightest enamel', '#acd9f7', '#075187'],
  ['Engine headings on its lightest enamel', '#ffffff', '#075187'],
  ['Reporting heading on its brightest pulse', '#152c42', '#acd9f7'],
  ['Reporting secondary labels on white', '#415b72', '#ffffff'],
  ['Primary action', '#ffffff', '#005e9a'],
]
function luminance(hex) {
  return hex.slice(1).match(/../g).map(pair => Number.parseInt(pair, 16) / 255)
    .map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [.2126, .7152, .0722][index], 0)
}
const svgContrast = textContrastPairs.map(([label, fg, bg]) => {
  const [high, low] = [luminance(fg), luminance(bg)].sort((a, b) => b - a)
  const ratio = (high + .05) / (low + .05)
  assert(ratio >= 4.5, `Insufficient contrast for ${label}`)
  return { label, ratio: Number(ratio.toFixed(2)) }
})
try {
  for (const [surface, url] of [['homepage', previewUrl], ['studio', new URL('?view=studio', previewUrl).href], ['standalone', standalone]]) {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, reducedMotion: 'reduce' })
      const errors = []
      const network = []
      page.on('pageerror', error => errors.push(error.message))
      page.on('request', request => network.push(request.url()))
      await page.goto(url)
      await page.locator('.cascade-art').waitFor()
      await page.evaluate(() => document.fonts.ready)
      if (surface === 'standalone') {
        await page.waitForFunction(() => window.renkimMotion?.duration === 10000)
        assert(network.every(url => !url.startsWith('http')), 'Standalone export needs an internet connection')
        const pose = await page.locator('.cascade-art').screenshot()
        await page.waitForTimeout(500)
        assert(pose.equals(await page.locator('.cascade-art').screenshot()), 'Standalone must start still under reduced motion')
        await page.evaluate(() => window.renkimMotion.seek(3950))
        await expect(page.locator('#messaging-route-guide')).toHaveAttribute('stroke-width', '2.400')
        await page.evaluate(() => window.renkimMotion.seek(10000))
        await expect(page.locator('#email-route-guide')).toHaveAttribute('stroke-width', '2.400')
      }
      const geometry = await page.locator('.cascade-art').evaluate(svg => {
        const { left, right, width } = svg.getBoundingClientRect()
        const reported = svg.getAttribute('aria-describedby')
        return { left, right, width, canvas: innerWidth, desc: Boolean(reported && document.getElementById(reported)?.textContent.trim()) }
      })
      assert(geometry.left >= 0 && geometry.right <= geometry.canvas && geometry.desc, 'Artwork is cropped or lacks a description')
      await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') })
      const audit = await page.evaluate(async () => {
        const result = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })
        return {
          violations: result.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map(node => node.target) })),
          incomplete: result.incomplete.map(({ id, nodes }) => ({ id, targets: nodes.map(node => node.target) })),
          passes: result.passes.length,
        }
      })
      if (surface === 'homepage') await page.screenshot({ path: `${evidence}/homepage-${width === 390 ? 'mobile' : 'desktop'}.png`, fullPage: true })
      results.push({ surface, width, ...audit, errors })
      assert.deepEqual(errors, [], `Runtime errors at ${surface} ${width}px`)
      console.log(`${surface} ${width}px: ${audit.passes} axe checks passed, ${audit.violations.length} violations, ${audit.incomplete.length} manual-review groups`)
      await page.close()
    }
  }
  const fallback = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
  await fallback.goto(standalone)
  assert(await fallback.locator('picture img').evaluate(image => image.complete && image.naturalWidth > 0), 'Standalone still is unavailable without JavaScript')
  const masters = []
  for (const [name, width] of [['renkim-cascade', 2280], ['renkim-cascade-mobile', 1408]]) {
    const svg = await readFile(`public/deliverables/${name}.svg`, 'utf8')
    assert(svg.includes('<text') && !/<image|<script|var\(--/.test(svg), 'The static master should contain live vector geometry and text')
    const png = sharp(`public/deliverables/${name}.png`)
    const metadata = await png.metadata()
    const stats = await png.stats()
    assert(metadata.hasAlpha && metadata.width === width && stats.channels.at(-1).min === 0 && stats.channels.at(-1).max === 255)
    masters.push({ name, width, height: metadata.height, svgBytes: Buffer.byteLength(svg) })
  }
  await writeFile(`${evidence}/final-audit.json`, JSON.stringify({ results, masters, svgContrast }, null, 2))
  assert(results.every(result => result.violations.length === 0), 'Accessibility audit found violations. See final-audit.json.')
} finally {
  await browser.close()
}
