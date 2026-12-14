export const glyphs = {
  email: 'M3 5h18v14H3z M3.5 6l8.5 7 8.5-7',
  sms: 'M3 5h18v11H10l-5 4v-4H3z M7 10h.2m4.7 0h.2m4.7 0h.2',
  mms: 'M3 4h18v13H10l-5 4v-4H3z M6 14l3.5-3.5 2.5 2.5 3.5-4 2.5 5 M8 8h.1',
  print: 'M7 8V3h10v5 M7 17H3V8h18v9h-4 M7 14h10v7H7z M17 11h1',
  mail: 'M3 4h18v16H3z M15 7h3v3h-3z M6 12h5m-5 4h8',
  complexity: 'M3 5h4c3 0 3 7 6 7h7 M3 19h4c3 0 3-7 6-7 M16 8l4 4-4 4',
  costs: 'M4 5v14h16 M7 8l5 5 3-2 5 4 M16 15h4v-4',
  control: 'M3 6h7m4 0h7M3 12h2m4 0h12M3 18h12m4 0h2 M10 4h4v4h-4z M5 10h4v4H5z M15 16h4v4h-4z',
  efficiency: 'M12 6v6l4 2 M8 3a9 9 0 1 1-5 8 M3 4v5h5',
  visibility: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  fullscreen: 'M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5',
  download: 'M12 3v12m-4-4 4 4 4-4M4 16v5h16v-5',
} as const

export type GlyphName = keyof typeof glyphs
