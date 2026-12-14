import { clampTime, loopDuration } from '../animation/cascadeTimeline'
import { createCascadeRenderer } from '../animation/renderCascade'

const scene = document.querySelector<HTMLElement>('[data-standalone-scene]')!
const toggle = document.querySelector<HTMLButtonElement>('[data-standalone-toggle]')!
const outcomes = document.querySelectorAll<HTMLLIElement>('.outcomes-list li')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const mobile = matchMedia('(max-width: 560px)')
let renderer: ReturnType<typeof createCascadeRenderer>
let time = 0
let frame = 0
let previous: number | undefined
let playing = !reduced.matches
let visible = !('IntersectionObserver' in window)
let hover = false

function draw(ms: number) {
  time = clampTime(ms)
  const emphasis = renderer.seek(time)
  outcomes.forEach((item, index) => {
    const value = (emphasis[index]?.value ?? 0).toFixed(3)
    if (item.style.getPropertyValue('--outcome-emphasis') !== value) item.style.setProperty('--outcome-emphasis', value)
  })
}

function layout() {
  const template = document.querySelector<HTMLTemplateElement>(mobile.matches ? '#mobile-art' : '#desktop-art')!
  renderer?.destroy()
  scene.replaceChildren(template.content.cloneNode(true))
  renderer = createCascadeRenderer(scene.querySelector('svg')!)
  draw(time)
}

function tick(now: number) {
  draw((time + (previous === undefined ? 0 : now - previous)) % loopDuration)
  previous = now
  frame = requestAnimationFrame(tick)
}

function sync() {
  cancelAnimationFrame(frame)
  previous = undefined
  toggle.hidden = reduced.matches
  toggle.textContent = playing ? 'Pause animation' : 'Play animation'
  if (playing && !reduced.matches && !document.hidden && visible && !hover) frame = requestAnimationFrame(tick)
}

function pause() { playing = false; sync() }
function play() { if (!reduced.matches) { playing = true; sync() } }
function seek(ms: number) { pause(); draw(ms) }

layout()
toggle.addEventListener('click', () => playing ? pause() : play())
scene.addEventListener('pointerenter', event => { hover = event.pointerType === 'mouse'; sync() })
scene.addEventListener('pointerleave', () => { hover = false; sync() })
document.addEventListener('visibilitychange', sync)
mobile.addEventListener('change', layout)
reduced.addEventListener('change', () => {
  if (reduced.matches) { playing = false; draw(0) }
  sync()
})
if ('IntersectionObserver' in window) {
  new IntersectionObserver(([entry]) => { visible = Boolean(entry?.isIntersecting); sync() }).observe(scene)
}
sync()
Object.assign(window, { renkimMotion: { duration: loopDuration, seek, play, pause } })
