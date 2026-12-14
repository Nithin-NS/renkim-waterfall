import { createTimeline } from 'animejs'

export const loopDuration = 10_000
export const channelIds = ['email', 'messaging', 'print-mail'] as const

// Each packet has exactly one destination and its own return event.
const dispatches = [
  { channel: 'email', start: 140 },
  { channel: 'messaging', start: 2710 },
  { channel: 'print-mail', start: 5280 },
] as const

const timings = {
  input: [0, 490],
  intake: [0, 90, 385, 490],
  engine: [405, 630, 820, 1050],
  selection: [730, 890, 2140, 2480],
  dispatch: [835, 1460],
  packet: [835, 940, 1370, 1480],
  terminal: [1390, 1510, 1560, 1770],
  returned: [1515, 1640, 2110, 2410],
  feedback: [1640, 2180],
  signal: [1640, 1710, 2110, 2220],
  report: [2110, 2230, 2270, 2480],
} as const

const ease = 'cubicBezier(0.4, 0, 0.25, 1)'

export function clampTime(time: number) {
  return Number.isFinite(time) ? Math.min(loopDuration, Math.max(0, time)) : 0
}

export function createCascadeTimeline() {
  const timeline = createTimeline({ autoplay: false })

  function track(time: number, points: readonly number[], values: readonly number[], easing = ease) {
    const target = { value: values[0]! }
    timeline.add(target, {
      value: points.slice(1).map((end, index) => ({
        from: values[index],
        to: values[index + 1],
        duration: end - points[index]!,
        ease: easing,
      })),
    }, time + points[0]!)
    return target
  }

  const progress = (start: number, points: readonly number[]) => track(start, points, [0, 1], 'linear')
  const pulse = (start: number, points: readonly number[]) => track(start, points, [0, 1, 1, 0])
  const scenes = dispatches.map(({ start, channel }) => ({
    start,
    index: channelIds.indexOf(channel),
    channel,
    input: progress(start, timings.input),
    intake: pulse(start, timings.intake),
    engine: pulse(start, timings.engine),
    selection: pulse(start, timings.selection),
    dispatch: progress(start, timings.dispatch),
    packet: pulse(start, timings.packet),
    terminal: pulse(start, timings.terminal),
    returned: pulse(start, timings.returned),
    feedback: progress(start, timings.feedback),
    signal: pulse(start, timings.signal),
    report: pulse(start, timings.report),
  }))
  const recap = pulse(0, [7810, 8020, 8330, 8630])
  const outcomes = [8050, 8270, 8490, 8710, 8930].map(start => pulse(start, [0, 140, 290, 610]))
  track(0, [0, loopDuration], [0, 1], 'linear')

  return {
    sample(time: number) {
      const ms = clampTime(time)
      timeline.seek(ms, true)
      return {
        scene: scenes.find(scene => ms >= scene.start && ms < scene.start + timings.selection[3]),
        recap: recap.value,
        outcomes,
      }
    },
    destroy: () => timeline.cancel(),
  }
}
