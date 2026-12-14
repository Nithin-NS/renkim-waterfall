import type { GlyphName } from '../artwork/icons/glyphs'

export const outcomes = [
  { icon: 'complexity', label: 'Less Complexity' },
  { icon: 'costs', label: 'Lower Costs' },
  { icon: 'control', label: 'Greater Control' },
  { icon: 'efficiency', label: 'Improved Efficiency' },
  { icon: 'visibility', label: 'Greater Visibility' },
] as const satisfies ReadonlyArray<{ icon: GlyphName; label: string }>
