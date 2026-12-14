import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { chromium } from 'playwright'
import { build } from 'vite'
import { previewUrl } from './export-static.mjs'

const output = 'deliverables/.export-work/standalone'
const layouts = ['desktop', 'mobile']

export async function exportStandalone(page) {
  await mkdir(output, { recursive: true })
  const artwork = []
  for (const layout of layouts) {
    await page.goto(new URL(`?view=motion&size=${layout}`, previewUrl).href)
    await page.waitForFunction(() => window.renkimMotion)
    const svg = await page.locator('.cascade-art').evaluate(element => {
      const clone = element.cloneNode(true)
      clone.removeAttribute('data-export-svg')
      return new XMLSerializer().serializeToString(clone).replace(/<!--[^]*?-->/g, '')
    })
    await writeFile(`${output}/renkim-motion-${layout}.svg`, svg)
    artwork.push(svg)
  }
  const outcomes = await page.locator('.outcomes-list').evaluate(element => element.outerHTML)
  const stills = await Promise.all(layouts.map(layout => readFile(`public/deliverables/renkim-cascade${layout === 'mobile' ? '-mobile' : ''}.svg`, 'base64')))
  const styles = `
  :root{--color-ink:#112a40;--color-secondary:#3e576d;--color-line:#d5e1ea;--color-line-strong:#849bad;--color-action:#005e9a;--color-paper:#fff;--color-selected:#e0effa;--font-body:"Segoe UI",Arial,sans-serif}
  *,*::before,*::after{box-sizing:border-box}
  body{margin:0;color:var(--color-ink);font-family:var(--font-body);font-synthesis:none}
  main{max-width:74rem;margin-inline:auto;padding:clamp(1rem,3vw,3rem)}
  [data-standalone-scene]{width:min(100%,69rem);margin-inline:auto}
  .cascade-art,picture img{display:block;width:100%;height:auto}
  button{display:block;min-height:44px;padding:0 .75rem;margin:0 auto 1rem;background:var(--color-paper);border:1px solid var(--color-line-strong);border-radius:6px;color:var(--color-ink);font:inherit;cursor:pointer}
  button[hidden]{display:none}
  button:hover{background:var(--color-selected)}
  button:focus-visible{outline:2px solid var(--color-action);outline-offset:4px}
  .outcomes-list{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));margin:0;padding:1rem 0;border-block-start:1px solid var(--color-line);list-style:none}
  .outcomes-list li{display:flex;align-items:center;justify-content:center;min-height:2rem;gap:.625rem;padding-inline:.5rem;font-size:.9rem;font-weight:600;color:color-mix(in srgb,var(--color-action) calc(var(--outcome-emphasis,0)*100%),var(--color-ink))}
  .outcomes-list li+li{border-inline-start:1px solid var(--color-line)}
  .outcomes-list svg{flex:none;color:var(--color-action);transform:translateY(calc(var(--outcome-emphasis,0)*-2px))}
  @media(max-width:720px){.outcomes-list{grid-template-columns:repeat(2,minmax(0,1fr));gap:.5rem}.outcomes-list li{justify-content:start;padding:0}.outcomes-list li+li{border:0}}
  @media(max-width:560px){[data-standalone-scene]{max-width:24rem}}
  `
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Renkim Intelligent Communication Cascade</title><style>${styles}</style></head>
<body><main aria-label="Renkim Intelligent Communication Cascade">
<div data-standalone-scene><picture><source media="(max-width: 560px)" srcset="data:image/svg+xml;base64,${stills[1]}"><img src="data:image/svg+xml;base64,${stills[0]}" alt="Customer communication data enters Renkim's routing engine. Selected delivery routes feed shared reporting."></picture></div>
<button type="button" data-standalone-toggle hidden>Pause animation</button>
${outcomes}
<template id="desktop-art">${artwork[0]}</template>
<template id="mobile-art">${artwork[1]}</template>
</main><script src="./renkim-cascade.js" defer></script></body></html>
`
  await writeFile(`${output}/index.html`, html)
  await build({
    configFile: false,
    publicDir: false,
    build: {
      lib: { entry: resolve('src/standalone/player.ts'), name: 'RenkimCascade', formats: ['iife'], fileName: () => 'renkim-cascade.js' },
      outDir: resolve(output),
      emptyOutDir: false,
    },
  })
}

if (process.argv[1]?.endsWith('export-standalone.mjs')) {
  const browser = await chromium.launch({ channel: 'chrome' })
  try {
    await exportStandalone(await browser.newPage())
  } finally {
    await browser.close()
  }
}
