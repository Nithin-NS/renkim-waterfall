import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cp, mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { zipTree } from './write-zip.mjs'

const base = 'Renkim-Waterfall-Final'
const final = `deliverables/${base}`
const archive = `${final}.zip`
const work = 'deliverables/.export-work'
const report = name => readFile(`${work}/evidence/${name}.json`, 'utf8').then(JSON.parse)
const [audit, lottie, dot, media] = await Promise.all([
  report('final-audit'), report('lottie-validation'), report('dotlottie-validation'), report('media-validation'),
])
assert(audit.results.length === 6 && audit.results.every(result => result.violations.length === 0 && result.errors.length === 0))
assert(lottie.length === 2 && lottie.every(result => result.player === 'lottie-web 5.13.0 SVG' && result.comparisons.length === 10))
assert(media.some(result => result.name === 'renkim-cascade-1080p.mp4' && result.frames === 300))
await mkdir(final)

async function copy(from, to) {
  const target = join(final, to)
  await mkdir(dirname(target), { recursive: true })
  await cp(from, target, { recursive: true, force: false, errorOnExist: true })
}

await copy('docs/delivery-readme.md', 'START-HERE.md')
for (const result of lottie) {
  const name = `renkim-cascade-${result.name}.json`
  const file = `${work}/web/${name}`
  assert.equal((await stat(file)).size, result.bytes, `Unverified Lottie file: ${name}`)
  await copy(file, `01-Web/Lottie/${name}`)
}
for (const result of dot.filter(item => item.passed)) {
  const name = `renkim-cascade-${result.name}.lottie`
  await copy(`${work}/web/${name}`, `01-Web/Lottie/${name}`)
}
await copy('node_modules/lottie-web/build/player/lottie_light.min.js', '01-Web/Lottie/lottie_light.min.js')
await copy('node_modules/lottie-web/LICENSE.md', '01-Web/Lottie/LICENSE-lottie-web.md')
for (const file of ['index.html', 'renkim-cascade.js', 'renkim-motion-desktop.svg', 'renkim-motion-mobile.svg']) {
  await copy(`${work}/standalone/${file}`, `01-Web/Standalone/${file}`)
}
await copy('node_modules/animejs/LICENSE.md', '01-Web/Standalone/LICENSE-animejs.md')

for (const { name } of audit.masters) {
  await copy(`public/deliverables/${name}.svg`, `02-Artwork/Masters/${name}.svg`)
  await copy(`public/deliverables/${name}.png`, `02-Artwork/Transparent-PNG/${name}.png`)
}
await copy('public/deliverables/assets', '02-Artwork/Components')
for (const result of media) {
  const folder = result.name.endsWith('-1080p.mp4') ? '03-Presentation' : '03-Presentation/Optional'
  await copy(`${work}/video/${result.name}`, `${folder}/${result.name}`)
}
for (const layout of ['desktop', 'mobile']) {
  await copy(`${work}/evidence/homepage-${layout}.png`, `03-Presentation/Screenshots/homepage-${layout}.png`)
}

for (const name of ['src', 'scripts', 'public', 'index.html', 'AGENTS.md', 'README.md', 'package.json',
  'package-lock.json', 'vite.config.ts', 'tsconfig.json', 'tsconfig.app.json', 'tsconfig.node.json']) {
  await copy(name, `04-Source/${name}`)
}
for (const name of ['creative-brief.md', 'RGB Renkim Logo 2026.png', '100% Employee Owned.webp']) {
  await copy(`references/${name}`, `04-Source/references/${name}`)
}
for (const name of ['creative-direction.md', 'design-system.md', 'animation-storyboard.md', 'technical-architecture.md',
  'reference-analysis.md', 'design-review.md', 'project-progress.md', 'implementation-guide.md', 'export-strategy.md',
  'asset-licensing.md', 'ai-assistance-disclosure.md', 'compliance-checklist.md']) {
  await copy(`docs/${name}`, `04-Source/docs/${name}`)
}
for (const name of ['implementation-guide.md', 'asset-licensing.md', 'ai-assistance-disclosure.md', 'compliance-checklist.md']) {
  await copy(`docs/${name}`, `05-Documentation/${name}`)
}
const exportGuide = await readFile('docs/export-strategy.md', 'utf8')
await writeFile(`${final}/05-Documentation/export-strategy.md`, exportGuide
  .replace('../public/deliverables', '../02-Artwork')
  .replace('../deliverables/renkim-motion-preview.mp4', '../03-Presentation/renkim-cascade-1080p.mp4'))
await copy('docs/reference-frames', '04-Source/docs/reference-frames')
await copy('docs/design-captures', '04-Source/docs/design-captures')
await mkdir(`${final}/04-Source/deliverables`, { recursive: true })
await copy('deliverables/renkim-motion-preview.mp4', '04-Source/deliverables/renkim-motion-preview.mp4')
await copy('deliverables/motion-review', '04-Source/deliverables/motion-review')
for (const name of ['homepage-desktop.png', 'homepage-mobile.png', 'artwork-studio.png']) {
  await copy(`deliverables/${name}`, `04-Source/deliverables/${name}`)
}
for (const name of ['lottie-validation.json', 'dotlottie-validation.json', 'media-validation.json', 'final-audit.json',
  'lottie-desktop-comparison.png', 'lottie-mobile-comparison.png']) {
  await copy(`${work}/evidence/${name}`, `05-Documentation/Validation/${name}`)
}

const hashes = []
async function inventory(folder, prefix = '') {
  for (const entry of await readdir(folder, { withFileTypes: true })) {
    const path = join(folder, entry.name)
    if (entry.isDirectory()) await inventory(path, `${prefix}${entry.name}/`)
    else {
      const digest = createHash('sha256').update(await readFile(path)).digest('hex')
      hashes.push(`${digest}  ${prefix}${entry.name}`)
    }
  }
}
await inventory(final)
await writeFile(`${final}/SHA256SUMS.txt`, hashes.sort((a, b) => a.slice(66).localeCompare(b.slice(66), 'en')).join('\n') + '\n')
const files = await zipTree(archive, final, base)
assert.equal(files, hashes.length + 1)
console.log(`Packaged ${files} files in ${archive}`)
