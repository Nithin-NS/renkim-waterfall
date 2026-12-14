import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { expect } from '@playwright/test'
import { previewUrl } from './export-static.mjs'

const output = 'deliverables/homepage-review'
const sizes = [[1920,1080],[1440,900],[1280,800],[1024,768],[768,1024],[390,844],[375,812],[320,568]]
const targets = [0, 1, 2, 3, 5, 7, 9, 10, 12, 20, 21.3]
const title = 'Quality Print and Mail, Text, and Email Solutions'
const browser = await chromium.launch({ channel: 'chrome' })
const results = []
await mkdir(output, { recursive: true })

function snapshot(page) {
  return page.locator('.hero-figure').evaluate(figure => {
    const svg = figure.querySelector('svg')
    const motion = [...svg.querySelectorAll('#motion-intake, #motion-dispatch, #motion-return, #engine-blade-0, #motion-report-highlight')]
    return {
      ms: Number(figure.dataset.playbackMs),
      loops: Number(figure.dataset.loopCount),
      state: motion.map(element => ['opacity', 'transform'].map(attr => element.getAttribute(attr))).flat(),
      viewBox: svg.getAttribute('viewBox'),
    }
  })
}
function reportErrors(page) {
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  return errors
}

try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, reducedMotion: 'no-preference' })
    const errors = reportErrors(page)
    await page.goto(previewUrl)
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await expect(page.locator('.cascade-art')).toBeVisible()
    await expect(page.getByText('... by a 100% employee owned business', { exact: true })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Contact us', exact: true })).toHaveAttribute('href', 'https://renkim.com/contact-us/')
    await expect(page.getByRole('link', { name: 'Services', exact: true })).toHaveAttribute('href', 'https://renkim.com/services/')
    assert.equal(await page.locator('footer, .studio, #playback-timeline').count(), 0)
    await expect(page.getByRole('button', { name: 'Pause animation', exact: true })).toBeVisible()
    const initial = await snapshot(page)
    await expect.poll(async () => (await snapshot(page)).ms).toBeGreaterThan(initial.ms + 300)
    const later = await snapshot(page)
    assert.notDeepEqual(later.state, initial.state, 'SVG rendering did not move')
    const measured = await page.evaluate(() => {
      const art = document.querySelector('.cascade-art')
      const header = document.querySelector('.renkim-header')
      const artBox = art.getBoundingClientRect()
      const vb = art.viewBox.baseVal
      const box = art.getBBox()
      const action = document.querySelector('.hero-actions')
      const h1 = document.querySelector('h1')
      const contact = getComputedStyle(action.firstElementChild)
      const services = getComputedStyle(action.lastElementChild)
      return {
        fontLoaded: document.fonts.check('700 32px "Plus Jakarta Sans"'),
        headerHeight: header.getBoundingClientRect().height,
        viewWidth: innerWidth, scrollWidth: document.documentElement.scrollWidth,
        artInBounds: artBox.left >= 0 && artBox.right <= innerWidth + .5,
        artNotClipped: box.x >= -1 && box.y >= -1 && box.x + box.width <= vb.width + 1 && box.y + box.height <= vb.height + 1,
        h1Bottom: h1.getBoundingClientRect().bottom,
        artTop: artBox.top,
        actionBottom: action.getBoundingClientRect().bottom,
        contact: [contact.backgroundColor, contact.height, contact.borderRadius, contact.fontFamily],
        services: [services.backgroundColor, services.height, services.borderRadius, services.fontFamily],
      }
    })
    assert(measured.scrollWidth === width && measured.artInBounds && measured.artNotClipped)
    assert(measured.fontLoaded && Math.abs(measured.headerHeight - 121) <= .1)
    assert.deepEqual(measured.contact.slice(0, 3), ['rgb(0, 255, 132)', '53px', '13px'])
    assert.deepEqual(measured.services.slice(0, 3), ['rgb(0, 118, 192)', '53px', '13px'])
    if (width <= 820) assert(measured.artTop >= measured.actionBottom, 'Stacked artwork overlaps the actions')
    if (width >= 1024) {
      const menu = page.getByRole('button', { name: 'What We Do', exact: true })
      await menu.hover()
      await expect(page.getByRole('link', { name: 'Print Document', exact: true })).toBeVisible()
      if (width === 1440) await page.screenshot({ path: `${output}/homepage-desktop-menu.png` })
      await page.mouse.move(2, 2)
      await expect(page.getByRole('link', { name: 'Print Document', exact: true })).toBeHidden()
    } else {
      await page.getByRole('button', { name: 'Open menu' }).press('Enter')
      await expect(page.getByRole('dialog', { name: 'Renkim menu' })).toBeVisible()
      await expect(page.getByRole('navigation', { name: 'Mobile navigation' })).toBeVisible()
      await page.getByRole('button', { name: 'What We Do', exact: true }).click()
      await expect(page.getByRole('link', { name: 'Print Document', exact: true })).toBeVisible()
      if (width === 390) await page.screenshot({ path: `${output}/homepage-mobile-menu.png` })
      await page.getByRole('button', { name: 'Close menu' }).click()
      await expect(page.getByRole('dialog')).toBeHidden()
    }
    if (width === 1440 || width === 390) {
      await page.screenshot({ path: `${output}/homepage-${width === 390 ? 'mobile' : 'desktop'}.png`, fullPage: true })
    }
    assert.deepEqual(errors, [], `Browser console at ${width}px`)
    results.push({ width, height, initial, later, measured, errors })
    await page.close()
    console.log(`${width}×${height}: autoplay, layout, copy, CTAs, and navigation passed`)
  }

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const errors = reportErrors(page)
  await page.goto(previewUrl, { waitUntil: 'domcontentloaded' })
  await page.locator('.cascade-art').waitFor()
  const frames = []
  for (const target of targets) {
    if (target > 0) {
      await page.waitForFunction(ms => {
        const figure = document.querySelector('.hero-figure')
        return Number(figure?.dataset.loopCount) * 10000 + Number(figure?.dataset.playbackMs) >= ms
      }, target * 1000)
    }
    const time = await snapshot(page)
    const shown = await page.screenshot({ path: `${output}/autoplay-${String(target).padStart(2, '0')}s.png` })
    const clip = await page.locator('.cascade-art').boundingBox()
    const svg = await page.screenshot({ clip })
    frames.push({ target, ...time, svgHash: createHash('sha256').update(svg).digest('hex'), homepageBytes: shown.length })
  }
  assert(new Set(frames.filter(frame => [1,2,3,5,7,9].includes(frame.target)).map(frame => frame.svgHash)).size >= 5)
  assert(frames.find(frame => frame.target === 12).loops >= 1)
  assert(frames.find(frame => frame.target === 20).loops >= 2)
  assert.notEqual(frames.at(-1).svgHash, frames.find(frame => frame.target === 20).svgHash)
  await page.locator('.cascade-art').hover()
  const onHover = await snapshot(page)
  await expect.poll(async () => (await snapshot(page)).ms).toBeGreaterThan(onHover.ms + 320)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.getByRole('button', { name: 'Play animation', exact: true })).toBeVisible()
  await expect(page.locator('.hero-figure')).toHaveAttribute('data-playback-ms', '0')
  const still = await snapshot(page)
  await page.waitForTimeout(450)
  assert.deepEqual(await snapshot(page), still)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect.poll(async () => (await snapshot(page)).ms).toBeGreaterThan(260)
  await page.getByRole('button', { name: 'Pause animation', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Resume animation', exact: true })).toBeFocused()
  const paused = await snapshot(page)
  await page.waitForTimeout(300)
  assert.deepEqual(await snapshot(page), paused)
  await page.getByRole('button', { name: 'Resume animation', exact: true }).press('Space')
  await expect.poll(async () => (await snapshot(page)).ms).toBeGreaterThan(paused.ms + 250)
  assert.deepEqual(errors, [])
  await page.close()

  const demo = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' })
  const demoErrors = reportErrors(demo)
  const play = demo.getByRole('button', { name: 'Play animation', exact: true })
  const pause = demo.getByRole('button', { name: 'Pause animation', exact: true })
  const resume = demo.getByRole('button', { name: 'Resume animation', exact: true })
  const systemReduced = () => demo.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  await demo.goto(previewUrl)
  await expect(play).toBeVisible()
  await play.scrollIntoViewIfNeeded()
  assert((await play.boundingBox()).height >= 44)
  const resting = await snapshot(demo)
  assert.equal(resting.ms, 0)
  await demo.waitForTimeout(300)
  assert.deepEqual(await snapshot(demo), resting)
  await play.press('Enter')
  await expect(pause).toBeFocused()
  await expect.poll(async () => (await snapshot(demo)).ms).toBeGreaterThan(350)
  assert.notDeepEqual((await snapshot(demo)).state, resting.state)
  assert.equal(await systemReduced(), true)
  await pause.click()
  await expect(resume).toBeVisible()
  await demo.reload()
  await expect(play).toBeVisible()
  assert.equal((await snapshot(demo)).ms, 0)

  await demo.goto(new URL('?motion=on', previewUrl).href)
  await expect(pause).toBeVisible()
  await expect.poll(async () => (await snapshot(demo)).ms).toBeGreaterThan(350)
  assert.equal(await systemReduced(), true)
  await demo.emulateMedia({ reducedMotion: 'no-preference' })
  await demo.emulateMedia({ reducedMotion: 'reduce' })
  await demo.waitForFunction(() => {
    const figure = document.querySelector('.hero-figure')
    return Number(figure?.dataset.loopCount) > 0 && Number(figure?.dataset.playbackMs) > 350
  }, undefined, { timeout: 15_000 })
  await pause.click()
  const overridePaused = await snapshot(demo)
  await expect(resume).toBeVisible()
  await demo.waitForTimeout(300)
  assert.deepEqual(await snapshot(demo), overridePaused)
  await resume.press('Enter')
  await expect.poll(async () => (await snapshot(demo)).ms).toBeGreaterThan(overridePaused.ms + 250)
  await demo.goto(previewUrl)
  await expect(play).toBeVisible()
  assert.equal((await snapshot(demo)).ms, 0)
  assert.deepEqual(demoErrors, [])
  await demo.close()
  console.log('Default reduced motion, keyboard opt-in, pause/resume, and URL override passed')

  const stillPage = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' })
  const epoch = new Date('2026-12-14T00:00:00Z')
  await stillPage.clock.install({ time: epoch })
  await stillPage.clock.pauseAt(new Date(epoch.getTime() + 1000))
  await stillPage.goto(previewUrl)
  await expect(stillPage.locator('.cascade-art')).toBeVisible()
  await stillPage.evaluate(() => document.fonts.ready)
  const exactStart = await snapshot(stillPage)
  assert.equal(exactStart.ms, 0)
  assert.equal(exactStart.loops, 0)
  await stillPage.screenshot({ path: `${output}/autoplay-exact-00s.png` })
  await stillPage.close()

  const studioPage = await browser.newPage()
  for (const route of ['/studio', '/preview', '/?view=studio']) {
    await studioPage.goto(new URL(route, previewUrl).href)
    await expect(studioPage.getByRole('heading', { name: 'Artwork studio', exact: true })).toBeVisible()
    await expect(studioPage.getByRole('link', { name: 'Homepage', exact: true })).toBeVisible()
  }
  await writeFile(`${output}/autoplay-evidence.json`, JSON.stringify({ frames, exactStart, viewports: results, hoverContinues: true, reducedMotion: true, manualPlayback: true, urlOverride: true, errors }, null, 2))
  console.log('Real-time homepage capture completed with zero seeks and two full loops')
} finally {
  await browser.close()
}
