export const palette = {
  brand: '#0076c0',
  ink: '#152c42',
  muted: '#415b72',
  deep: '#092f50',
  edge: '#075187',
  dark: '#071f35',
  surface: '#ffffff',
  frost: '#f2f8fd',
  ice: '#ddecf7',
  line: '#a8c3d7',
  rail: '#c5dceb',
  mid: '#4b86af',
  sky: '#73c6fb',
  pale: '#acd9f7',
} as const

export const artworkStyle = {
  ...Object.fromEntries(Object.entries(palette).map(([name, value]) => [`--a-${name}`, value])),
  fontFamily: 'Segoe UI, Arial, sans-serif',
}

export const stroke = { icon: 1.6, fine: 1, route: 1.5, rail: 7 }

const desktop = {
  viewBox: '0 0 760 572',
  input: 'translate(31 71)',
  engine: 'translate(288 48)',
  channels: ['translate(88 264)', 'translate(313 286)', 'translate(555 311)'],
  report: 'translate(410 458)',
  inputRoute: 'M172 134 H254 Q271 134 271 113 Q271 107 288 107',
  routes: [
    'M356 202 V216 Q356 240 328 240 H197 C170 240 154 252 154 277',
    'M457 202 V220 C457 250 379 242 379 278 V296',
    'M558 202 V237 C558 269 621 258 621 300 V325',
  ],
  events: [
    'M218 349 V389 Q218 416 246 416 H444 Q483 416 483 458',
    'M443 371 V381 Q443 401 464 401 H513 Q546 401 546 458',
    'M685 396 V412 Q685 437 655 437 H633 Q614 437 614 458',
  ],
  dispatch: 'translate(251 240)',
  confirmations: [[218, 349], [443, 371], [685, 396]],
}

const mobile = {
  viewBox: '0 0 352 506',
  input: 'translate(8 9) scale(.75)',
  engine: 'translate(38 96) scale(.82)',
  channels: ['translate(0 270) scale(.82)', 'translate(120 284) scale(.82)', 'translate(240 298) scale(.82)'],
  report: 'translate(52 402) scale(.92)',
  inputRoute: 'M114 56 H162 Q181 56 181 73 V96',
  routes: [
    'M94 222 V227 C94 249 54 239 54 266 V281',
    'M176 222 V292',
    'M259 222 V235 C259 258 294 250 294 277 V309',
  ],
  events: [
    'M106 338 V366 C106 383 119 381 119 402',
    'M226 352 V369 Q226 384 205 384 H193 Q177 384 177 402',
    'M345 366 V376 Q345 391 319 391 H269 Q242 391 242 402',
  ],
  dispatch: 'translate(72 246) rotate(-24) scale(.78)',
  confirmations: [[106, 338], [226, 352], [345, 366]],
}

export const artworkLayouts = { desktop, mobile }
