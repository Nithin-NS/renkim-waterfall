import { mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from 'playwright'
import sharp from 'sharp'

export const previewUrl = process.env.RENKIM_PREVIEW_URL ?? 'http://localhost:5173'

async function readSvg(page, options) {
  const url = new URL(previewUrl)
  url.search = new URLSearchParams({ view: 'studio', static: '1', ...options }).toString()
  await page.goto(url.href)
  return page.locator('[data-export-svg]').evaluate(element => {
    const clone = element.cloneNode(true)
    const tokens = Object.fromEntries(
      Array.from(element.style).filter(name => name.startsWith('--a-')).map(name => [name, element.style.getPropertyValue(name).trim()]),
    )
    const { width, height } = element.viewBox.baseVal
    clone.setAttribute('width', width)
    clone.setAttribute('height', height)
    clone.setAttribute('font-family', element.style.fontFamily)
    for (const name of ['style', 'class', 'data-export-svg']) clone.removeAttribute(name)
    for (const node of [clone, ...clone.querySelectorAll('*')]) {
      for (const { name, value } of Array.from(node.attributes)) {
        if (value.includes('var(--a-')) node.setAttribute(name, value.replace(/var\((--a-\w+)\)/g, (_, key) => tokens[key]))
      }
    }
    return { width, svg: new XMLSerializer().serializeToString(clone) }
  })
}

export async function exportStatic(page) {
  const output = 'public/deliverables'
  await mkdir(`${output}/assets`, { recursive: true })
  for (const [size, name, pngWidth] of [
    ['desktop', 'renkim-cascade', 2280],
    ['mobile', 'renkim-cascade-mobile', 1408],
  ]) {
    const { svg, width } = await readSvg(page, { size })
    if (svg.includes('var(--') || !svg.includes('<text')) throw new Error(`Invalid editable master: ${size}`)
    await writeFile(`${output}/${name}.svg`, svg)
    const png = await sharp(Buffer.from(svg), { density: 72 * (pngWidth / width) }).png().toBuffer()
    const metadata = await sharp(png).metadata()
    if (!metadata.hasAlpha || metadata.width !== pngWidth) throw new Error(`Invalid transparent PNG: ${size}`)
    await writeFile(`${output}/${name}.png`, png)
    console.log(`${name}: ${Buffer.byteLength(svg)} B SVG, ${metadata.width}×${metadata.height} transparent PNG`)
  }

  const assets = await page.locator('#asset-select optgroup option').evaluateAll(options => options.map(option => option.value))
  for (const asset of assets) {
    const { svg } = await readSvg(page, { asset })
    await writeFile(`${output}/assets/${asset}.svg`, svg)
  }
  console.log(`Exported ${assets.length} individual vector assets`)
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await exportStatic(await browser.newPage())
  } finally {
    await browser.close()
  }
}
