import { palette, stroke } from '../config/artwork'
import { channelIds, createCascadeTimeline } from './cascadeTimeline'

function mix(from: string, to: string, weight: number) {
  if (weight <= 0) return from
  if (weight >= 1) return to
  const base = parseInt(from.slice(1), 16)
  const accent = parseInt(to.slice(1), 16)
  const channels = [16, 8, 0].map(shift =>
    Math.round(((base >> shift) & 255) * (1 - weight) + ((accent >> shift) & 255) * weight),
  )
  return `rgb(${channels.join(',')})`
}

export function createCascadeRenderer(svg: SVGSVGElement) {
  function node<T extends SVGElement = SVGElement>(selector: string) {
    const element = svg.querySelector<T>(selector)
    if (!element) throw new Error(`Missing cascade animation target: ${selector}`)
    return element
  }

  function path(selector: string) {
    const element = node<SVGPathElement>(selector)
    return { element, length: element.getTotalLength() }
  }

  // Cache geometry and targets once per layout. Each frame uses SVG presentation attributes.
  const timeline = createCascadeTimeline()
  const input = path('#input-route')
  const intake = node('#motion-intake')
  const dispatch = node('#motion-dispatch')
  const feedback = node('#motion-return')
  const restingInput = node('#data-packet')
  const restingDispatch = node('#dispatch-packet')
  const orbit = node('#engine-orbits')
  const rotor = [0, 120, 240].map(angle => ({ angle, blade: node(`#engine-blade-${angle}`) }))
  const enginePacket = node('#engine-packet')
  const inlet = node('#engine-inlet')
  const reportHighlight = node('#motion-report-highlight')
  const reportReceipt = node('#reporting-confirmation')
  const ledger = node('#motion-ledger')
  const firstLedgerLine = node('#reporting-event-ledger > path:first-child')
  const mobile = svg.viewBox.baseVal.width < 500
  const channels = channelIds.map(id => ({
    route: path(`#${id}-route-guide`),
    bed: node(`#${id}-route > path:first-child`),
    event: path(`#${id}-event-guide`),
    icon: node(`#${id}-channel [data-channel-object]`),
    accent: node(`#${id}-channel [data-channel-accent]`),
    receipt: node(`#${id}-confirmation`),
    runReceipt: node(`#motion-${id}-confirmation`),
  }))
  let resting = false

  function opacity(element: SVGElement, value: number) {
    element.setAttribute('opacity', value.toFixed(4))
  }

  function move(element: SVGElement, guide: ReturnType<typeof path>, progress: number, alpha: number) {
    opacity(element, alpha)
    if (alpha > 0) {
      element.removeAttribute('display')
      const point = guide.element.getPointAtLength(guide.length * progress)
      element.setAttribute('transform', `translate(${point.x.toFixed(3)} ${point.y.toFixed(3)})${mobile ? ' scale(.83)' : ''}`)
    } else {
      element.setAttribute('display', 'none')
      element.removeAttribute('transform')
    }
  }

  function seek(ms: number) {
    const { scene, recap, outcomes } = timeline.sample(ms)
    if (resting && !scene && recap === 0) return outcomes
    resting = !scene && recap === 0
    const selection = scene?.selection.value ?? 0
    const processing = scene?.engine.value ?? 0
    const ingress = scene?.intake.value ?? 0
    const returned = scene?.returned.value ?? 0
    const settling = Math.max(ingress, processing, selection)
    const active = scene ? channels[scene.index]! : channels[0]
    const alternate = scene && scene.index > 0 ? selection : 0

    opacity(restingInput, 1 - settling)
    opacity(restingDispatch, 1 - settling)
    move(intake, input, scene?.input.value ?? 0, ingress)
    move(dispatch, active.route, scene?.dispatch.value ?? 0, scene?.packet.value ?? 0)
    move(feedback, active.event, scene?.feedback.value ?? 0, scene?.signal.value ?? 0)
    inlet.setAttribute('stroke', mix(palette.sky, palette.pale, processing))
    orbit.setAttribute('data-processing', processing.toFixed(3))
    for (const { angle, blade } of rotor) {
      blade.setAttribute('transform', `rotate(${(angle + processing * 13).toFixed(3)})`)
    }
    enginePacket.setAttribute('transform', `scale(${(1 + processing * .075).toFixed(4)})`)

    channels.forEach((channel, index) => {
      const emphasized = index === 0 ? 1 - alternate : scene?.index === index ? selection : 0
      const terminal = scene?.index === index ? scene.terminal.value : 0
      const confirmation = index === 0
        ? Math.max(alternate, scene?.index === 0 ? settling * (1 - returned) : 0)
        : scene?.index === index ? returned : 0
      channel.route.element.setAttribute('stroke', mix(palette.mid, palette.brand, emphasized))
      channel.route.element.setAttribute('stroke-width', (stroke.route + .9 * emphasized).toFixed(3))
      channel.bed.setAttribute('stroke', mix(palette.ice, palette.pale, emphasized))
      channel.bed.setAttribute('stroke-width', (stroke.rail + 2 * emphasized).toFixed(3))
      channel.accent.setAttribute('stroke', mix(palette.line, palette.brand, emphasized))
      channel.event.element.setAttribute('stroke', mix(palette.mid, palette.brand, emphasized))
      channel.event.element.setAttribute('stroke-opacity', (.65 + .35 * emphasized).toFixed(4))
      channel.icon.setAttribute('transform', `translate(0 ${(-2 * terminal).toFixed(3)})`)
      opacity(channel.receipt, 1 - confirmation)
      opacity(channel.runReceipt, confirmation)
    })

    const reportPulse = scene?.report.value ?? 0
    const ledgerActivity = scene && scene.index > 0 ? returned * Math.min(1, reportPulse * 1.5) : 0
    opacity(reportHighlight, Math.max(reportPulse, recap) * .66)
    opacity(reportReceipt, 1 - ledgerActivity)
    firstLedgerLine.setAttribute('stroke', mix(palette.brand, palette.mid, ledgerActivity))
    opacity(ledger, ledgerActivity)
    ledger.setAttribute('transform', `translate(0 ${51 + (scene?.index ?? 0) * 14})`)
    return outcomes
  }

  return { seek, destroy: timeline.destroy }
}
