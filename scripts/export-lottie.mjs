import { mkdir, writeFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { previewUrl } from './export-static.mjs'
import { svgPath } from './lottie-path.mjs'

export const webExportDir = 'deliverables/.export-work/web'
export const layouts = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
]
const fps = 30
const frames = 300
const round = (value, places = 3) => Number(value.toFixed(places))
const staticValue = k => ({ a: 0, k })
const linear = { x: [.33], y: [.33] }

function color(value) {
  if (value.startsWith('color(srgb ')) {
    return value.slice(11, -1).trim().split(/\s+/).slice(0, 3).map(channel => round(Number(channel), 4))
  }
  const channels = value.match(/[\d.]+/g)?.map(Number)
  if (!channels || channels.length < 3 || !/^rgba?\(/.test(value)) {
    throw new Error(`Unsupported SVG paint ${value}`)
  }
  return channels.slice(0, 3).map(channel => round(channel / 255, 4))
}

function series(values, threshold = .0001, position = false) {
  const vector = Array.isArray(values[0])
  const data = vector ? values : values.map(value => [value])
  if (data.every(value => value.every((component, i) => Math.abs(component - data[0][i]) <= threshold))) {
    return staticValue(values[0])
  }

  const keep = [0]
  function simplify(first, last) {
    let error = threshold
    let split
    for (let frame = first + 1; frame < last; frame++) {
      const fraction = (frame - first) / (last - first)
      const difference = Math.max(...data[frame].map((part, i) =>
        Math.abs(part - (data[first][i] + (data[last][i] - data[first][i]) * fraction)),
      ))
      if (difference > error) {
        error = difference
        split = frame
      }
    }
    if (split !== undefined) {
      simplify(first, split)
      keep.push(split)
      simplify(split, last)
    }
  }
  simplify(0, data.length - 1)
  keep.push(data.length - 1)
  return {
    a: 1,
    k: keep.map((frame, index) => {
      const start = { t: frame, s: data[frame] }
      if (index === keep.length - 1) return start
      return {
        ...start, i: linear, o: linear,
        ...(position ? { ti: [0, 0, 0], to: [0, 0, 0] } : {}),
      }
    }),
  }
}

function stableInvisibleTransforms(samples) {
  return samples.map((sample, frame) => {
    if (sample.opacity > 0 || !sample.hidden) return sample
    const previous = samples[frame - 1]
    const next = samples[frame + 1]
    const neighbor = next?.opacity > 0 ? next : previous?.opacity > 0 ? previous : sample
    return { ...sample, position: neighbor.position, scale: neighbor.scale, rotation: neighbor.rotation }
  })
}

function layerFrom(def, raw, index) {
  const samples = stableInvisibleTransforms(raw)
  const property = (name, tolerance, position) => series(samples.map(sample => sample[name]), tolerance, position)
  const isText = def.tag === 'text'
  const layer = {
    nm: def.name, ind: index + 1, ty: isText ? 5 : 4, ip: 0, op: frames, st: 0, sr: 1, ao: 0, ddd: 0, bm: 0,
    ks: {
      a: staticValue([0, 0, 0]),
      p: property('position', .11, true),
      s: property('scale', .025),
      r: property('rotation', .045),
      o: property('opacity', .25),
    },
  }

  if (isText) {
    let previous
    const textKeys = []
    for (let i = 0; i < raw.length && i < frames; i++) {
      const fill = raw[i].fill
      if (fill !== previous) textKeys.push({ t: i, s: {
        t: def.text, s: def.fontSize, f: def.fontId, j: 0, tr: 0, lh: def.fontSize * 1.2, ls: 0, fc: color(fill),
      } })
      previous = fill
    }
    return { ...layer, t: { d: { k: textKeys }, p: {}, m: { g: 1, a: staticValue([0, 0]) }, a: [] } }
  }

  const shapes = def.tag === 'circle'
    ? [{ ty: 'el', d: 1, p: staticValue(def.center), s: staticValue([def.r * 2, def.r * 2]) }]
    : svgPath(def.d).map(k => ({ ty: 'sh', ks: staticValue(k) }))

  if (def.stroke !== 'none') {
    const modes = { butt: 1, round: 2, square: 3, miter: 1, bevel: 3 }
    shapes.push({
      ty: 'st', c: series(raw.map(sample => color(sample.stroke)), .003),
      o: property('strokeOpacity', .25), w: property('strokeWidth', .025),
      lc: modes[def.cap], lj: modes[def.join], ml: def.miter,
      ...(def.dashes.length ? { d: [...def.dashes.map((value, i) => ({ n: i % 2 ? 'g' : 'd', v: staticValue(value) })), { n: 'o', v: staticValue(0) }] } : {}),
    })
  }
  if (def.gradient) {
    const { start, end, stops } = def.gradient
    shapes.push({
      ty: 'gf', t: 1, o: staticValue(100), r: 1, s: staticValue(start), e: staticValue(end),
      g: { p: stops.length, k: staticValue(stops.flatMap(stop => [stop.offset, ...color(stop.color)])) },
    })
  } else if (def.fill !== 'none') {
    shapes.push({ ty: 'fl', c: series(raw.map(sample => color(sample.fill)), .003), o: staticValue(def.fillOpacity), r: def.evenOdd ? 2 : 1 })
  }
  return { ...layer, shapes }
}

export async function captureLottieSource(page, layout) {
  await page.setViewportSize({ width: layout.width, height: layout.height })
  await page.goto(new URL(`?view=motion${layout.name === 'mobile' ? '&size=mobile' : ''}`, previewUrl).href)
  await page.waitForFunction(() => window.renkimMotion?.duration === 10_000)
  await page.evaluate(() => document.fonts.ready)
  return page.evaluate(({ fps, frames }) => {
    const svg = document.querySelector('.cascade-art')
    const strip = document.querySelector('.motion-review-outcomes')
    const artBox = svg.getBoundingClientRect()
    const stripBox = strip.getBoundingClientRect()
    const x = Math.floor(Math.min(artBox.left, stripBox.left))
    const y = Math.floor(artBox.top)
    const crop = { x, y, width: Math.ceil(Math.max(artBox.right, stripBox.right)) - x, height: Math.ceil(stripBox.bottom) - y }
    const canvas = document.createElement('canvas').getContext('2d')
    const number = value => Number.parseFloat(value) || 0
    const r = (value, places = 3) => Number(value.toFixed(places))

    function fontData(text, style) {
      return {
        text: text.trim(), fontId: `system-${style.fontWeight}`,
        fontSize: number(style.fontSize), weight: style.fontWeight, family: style.fontFamily,
      }
    }
    function definition(element) {
      const style = getComputedStyle(element)
      const tag = element.localName
      const def = {
        tag, name: element.id || `${element.closest('[id]')?.id ?? 'outcome'} ${tag}`,
        fill: style.fill, fillOpacity: number(style.fillOpacity) * 100, evenOdd: style.fillRule === 'evenodd',
        stroke: style.stroke, cap: style.strokeLinecap, join: style.strokeLinejoin, miter: number(style.strokeMiterlimit),
        dashes: style.strokeDasharray === 'none' ? [] : style.strokeDasharray.split(/[ ,]+/).map(number),
      }
      if (tag === 'text') Object.assign(def, fontData(element.textContent, style))
      if (tag === 'path') def.d = element.getAttribute('d')
      if (tag === 'circle') {
        def.r = element.r.baseVal.value
        def.center = [element.cx.baseVal.value, element.cy.baseVal.value]
      }
      if (style.fill.startsWith('url(')) {
        const gradient = document.getElementById(style.fill.match(/#([^)"']+)/)[1])
        const box = element.getBBox()
        const factor = (name, fallback) => {
          const value = gradient.getAttribute(name) ?? fallback
          return number(value) / (value.endsWith('%') ? 100 : 1)
        }
        const sx = factor('x1', '0')
        const sy = factor('y1', '0')
        const dx = factor('x2', '1') - sx
        const dy = factor('y2', '0') - sy
        // Convert objectBoundingBox interpolation to an equivalent user-space projection.
        const projection = [dx / box.width, dy / box.height].map(value => value / (dx ** 2 + dy ** 2))
        const start = [box.x + box.width * sx, box.y + box.height * sy]
        def.gradient = {
          start,
          end: projection.map((value, i) => r(start[i] + value / (projection[0] ** 2 + projection[1] ** 2))),
          stops: Array.from(gradient.querySelectorAll('stop'), stop => ({ offset: stop.offset.baseVal, color: getComputedStyle(stop).stopColor })),
        }
      }
      return def
    }
    function rectangle(element, side, title) {
      const box = element.getBoundingClientRect()
      const style = getComputedStyle(element)
      const thickness = number(side === 'left' ? style.borderLeftWidth : style.borderTopWidth)
      if (!thickness) return null
      const width = side === 'left' ? thickness : box.width
      const height = side === 'left' ? box.height : thickness
      const fill = side === 'left' ? style.borderLeftColor : style.borderTopColor
      return {
        def: { tag: 'path', name: title, d: `M0 0H${width}V${height}H0Z`, fill, fillOpacity: 100, stroke: 'none' },
        sample: () => ({ fill, position: [box.x - x, box.y - y, 0].map(value => r(value)), scale: [100, 100, 100], rotation: 0, opacity: 100 }),
      }
    }
    function shape(element) {
      const def = definition(element)
      return {
        def,
        sample() {
          const matrix = element.getScreenCTM() ?? new DOMMatrix()
          const tx = def.tag === 'text' ? number(element.getAttribute('x')) : 0
          const ty = def.tag === 'text' ? number(element.getAttribute('y')) : 0
          const point = { x: matrix.e + matrix.a * tx + matrix.c * ty, y: matrix.f + matrix.b * tx + matrix.d * ty }
          const style = getComputedStyle(element)
          let opacity = 100
          let hidden = false
          for (let current = element; current instanceof SVGElement; current = current.parentElement) {
            const local = getComputedStyle(current)
            opacity *= number(local.opacity)
            hidden ||= local.display === 'none' || local.visibility === 'hidden'
          }
          return {
            position: [r(point.x - x), r(point.y - y), 0],
            scale: [r(Math.hypot(matrix.a, matrix.b) * 100), r(Math.hypot(matrix.c, matrix.d) * 100), 100],
            rotation: r(Math.atan2(matrix.b, matrix.a) * 180 / Math.PI),
            opacity: hidden ? 0 : r(opacity),
            hidden,
            fill: style.fill, stroke: style.stroke, strokeWidth: number(style.strokeWidth), strokeOpacity: number(style.strokeOpacity) * 100,
          }
        },
      }
    }
    const entries = Array.from(svg.querySelectorAll('path, circle, text')).filter(node => !node.closest('defs')).map(shape)
    entries.push(rectangle(strip, 'top', 'Outcomes divider'))
    for (const item of strip.querySelectorAll('li')) {
      entries.push(rectangle(item, 'left', 'Outcome separator'))
      entries.push(...Array.from(item.querySelectorAll('svg path'), shape))
      const style = getComputedStyle(item)
      const text = [...item.childNodes].find(node => node.nodeType === Node.TEXT_NODE && node.textContent.trim())
      const range = document.createRange()
      range.selectNodeContents(text)
      const box = range.getBoundingClientRect()
      const def = { tag: 'text', name: text.textContent.trim(), ...fontData(text.textContent, style) }
      canvas.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const baseline = box.top + canvas.measureText(def.text).fontBoundingBoxAscent
      entries.push({
        def,
        sample: () => ({
          position: [r(box.x - x), r(baseline - y), 0], scale: [100, 100, 100], rotation: 0,
          opacity: 100, fill: getComputedStyle(item).color,
        }),
      })
    }
    const active = entries.filter(Boolean)
    const samples = active.map(() => [])
    for (let frame = 0; frame <= frames; frame++) {
      window.renkimMotion.seek(frame * 1000 / fps)
      active.forEach((entry, index) => samples[index].push(entry.sample()))
    }
    window.renkimMotion.seek(0)
    return { crop, definitions: active.map(entry => entry.def), samples }
  }, { fps, frames })
}

export function lottieFrom(source, name) {
  const { crop, definitions, samples } = source
  const fonts = new Map(definitions.filter(def => def.tag === 'text').map(def => [def.fontId, {
    fName: def.fontId, fFamily: def.family, fStyle: 'Normal', fWeight: def.weight, ascent: 75, fOrigin: 'n',
  }]))
  return {
    v: '5.13.0', fr: fps, ip: 0, op: frames, w: crop.width, h: crop.height, nm: `Renkim Cascade – ${name}`,
    ddd: 0, assets: [], fonts: { list: [...fonts.values()] },
    layers: definitions.map((def, index) => layerFrom(def, samples[index], index)).reverse(),
    markers: [{ tm: 0, cm: 'Approved resting pose', dr: 0 }],
  }
}

export async function exportLottie(page) {
  await mkdir(webExportDir, { recursive: true })
  for (const layout of layouts) {
    const source = await captureLottieSource(page, layout)
    const json = JSON.stringify(lottieFrom(source, layout.name))
    await writeFile(`${webExportDir}/renkim-cascade-${layout.name}.json`, json)
    await writeFile(`${webExportDir}/${layout.name}-crop.json`, JSON.stringify(source.crop))
    console.log(`${layout.name} Lottie JSON: ${Buffer.byteLength(json)} bytes`)
  }
}

if (process.argv[1]?.endsWith('export-lottie.mjs')) {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--disable-gpu'] })
  try {
    await exportLottie(await browser.newPage())
  } finally {
    await browser.close()
  }
}
