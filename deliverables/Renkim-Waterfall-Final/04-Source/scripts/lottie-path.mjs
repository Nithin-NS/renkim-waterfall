const round = value => Math.round(value * 10000) / 10000
const radians = degrees => degrees * Math.PI / 180

// SVG endpoint arcs become cubic segments of at most a quarter turn.
function arc(start, finish, rx, ry, tilt, large, sweep, add) {
  if (start[0] === finish[0] && start[1] === finish[1]) return
  if (!rx || !ry) { add(finish); return }
  const angle = radians(tilt)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const dx = (start[0] - finish[0]) / 2
  const dy = (start[1] - finish[1]) / 2
  const x = cos * dx + sin * dy
  const y = -sin * dx + cos * dy
  const expansion = Math.max(1, Math.hypot(x / rx, y / ry))
  rx *= expansion
  ry *= expansion
  const ratio = (x / rx) ** 2 + (y / ry) ** 2
  const sign = large === sweep ? -1 : 1
  const factor = sign * Math.sqrt(Math.max(0, (1 - ratio) / ratio))
  const cx = factor * rx * y / ry
  const cy = -factor * ry * x / rx
  const origin = [(start[0] + finish[0]) / 2 + cos * cx - sin * cy, (start[1] + finish[1]) / 2 + sin * cx + cos * cy]
  const first = Math.atan2((y - cy) / ry, (x - cx) / rx)
  let delta = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - first
  if (sweep && delta < 0) delta += 2 * Math.PI
  if (!sweep && delta > 0) delta -= 2 * Math.PI
  const segments = Math.ceil(Math.abs(delta) / (Math.PI / 2))
  const step = delta / segments
  const project = (u, v) => [origin[0] + cos * rx * u - sin * ry * v, origin[1] + sin * rx * u + cos * ry * v]
  for (let segment = 0; segment < segments; segment++) {
    const a = first + segment * step
    const b = a + step
    const k = 4 / 3 * Math.tan(step / 4)
    add(segment === segments - 1 ? finish : project(Math.cos(b), Math.sin(b)),
      project(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)),
      project(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)))
  }
}

export function svgPath(d) {
  const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g) ?? []
  const shapes = []
  let cursor = 0
  let point = [0, 0]
  let shape
  let command = ''
  let previous = ''
  let previousControl
  const take = () => {
    const value = Number(tokens[cursor++])
    if (!Number.isFinite(value)) throw new Error(`Malformed SVG path: ${d}`)
    return value
  }
  const relativePoint = relative => [take() + (relative ? point[0] : 0), take() + (relative ? point[1] : 0)]
  const subtract = (a, b) => a.map((value, i) => round(value - b[i]))
  const add = (end, control1 = point, control2 = end) => {
    const previous = shape.v.length - 1
    if (previous >= 0) shape.o[previous] = subtract(control1, point)
    shape.v.push(end.map(round))
    shape.i.push(subtract(control2, end))
    shape.o.push([0, 0])
    point = end
  }
  while (cursor < tokens.length) {
    if (/^[a-zA-Z]$/.test(tokens[cursor])) command = tokens[cursor++]
    const relative = command === command.toLowerCase()
    const opcode = command.toUpperCase()
    switch (opcode) {
      case 'M':
        shape = { c: false, v: [], i: [], o: [] }
        shapes.push(shape)
        add(relativePoint(relative))
        command = relative ? 'l' : 'L'
        break
      case 'L': add(relativePoint(relative)); break
      case 'H': add([take() + (relative ? point[0] : 0), point[1]]); break
      case 'V': add([point[0], take() + (relative ? point[1] : 0)]); break
      case 'C': {
        const first = relativePoint(relative)
        const second = relativePoint(relative)
        add(relativePoint(relative), first, second)
        previousControl = second
        break
      }
      case 'S': {
        const first = ['C', 'S'].includes(previous) ? point.map((part, i) => 2 * part - previousControl[i]) : point
        const second = relativePoint(relative)
        add(relativePoint(relative), first, second)
        previousControl = second
        break
      }
      case 'Q': {
        const control = relativePoint(relative)
        const end = relativePoint(relative)
        const toward = anchor => anchor.map((value, i) => value + 2 / 3 * (control[i] - value))
        add(end, toward(point), toward(end))
        break
      }
      case 'A': {
        const rx = Math.abs(take())
        const ry = Math.abs(take())
        const tilt = take()
        const large = take()
        const sweep = take()
        arc(point, relativePoint(relative), rx, ry, tilt, large, sweep, add)
        break
      }
      case 'Z': {
        shape.c = true
        const last = shape.v.at(-1)
        const first = shape.v[0]
        if (shape.v.length > 1 && last.every((value, i) => value === first[i])) {
          shape.v.pop()
          shape.i[0] = shape.i.pop()
          shape.o.pop()
        }
        point = first
        command = ''
        break
      }
      default: throw new Error(`Unsupported SVG path command ${command}: ${d}`)
    }
    previous = opcode
  }
  return shapes.filter(shape => shape.v.length > 1)
}
