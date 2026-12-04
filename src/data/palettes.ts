export const INK = '#1b1723'
export const CREAM = '#fff8ef'
export const ROSE = '#e8365d'
export const LIME = '#ddf06b'
export const VIOLET = '#6c5ce7'

export interface Swatch {
  name: string
  value: string
}

export const PALETTE: Swatch[] = [
  { name: 'Ink', value: '#1b1723' },
  { name: 'Soft black', value: '#35303f' },
  { name: 'Cream', value: '#fff8ef' },
  { name: 'Paper', value: '#f4ede2' },
  { name: 'Rose', value: '#e8365d' },
  { name: 'Blush', value: '#ffd7e0' },
  { name: 'Terracotta', value: '#c4633f' },
  { name: 'Butter', value: '#ffe39b' },
  { name: 'Lime', value: '#ddf06b' },
  { name: 'Sage', value: '#cfdcc4' },
  { name: 'Forest', value: '#274233' },
  { name: 'Sky', value: '#bfe3ff' },
  { name: 'Cobalt', value: '#2c4bd8' },
  { name: 'Lavender', value: '#e9e1ff' },
  { name: 'Violet', value: '#6c5ce7' },
  { name: 'Plum', value: '#4b2e4f' },
]

export interface GradientPreset {
  name: string
  from: string
  to: string
  angle: number
}

export const GRADIENTS: GradientPreset[] = [
  { name: 'Peach', from: '#ffb199', to: '#e8365d', angle: 150 },
  { name: 'Sunset', from: '#ffd166', to: '#ef476f', angle: 135 },
  { name: 'Citrus', from: '#f7f7a8', to: '#a8e063', angle: 160 },
  { name: 'Lagoon', from: '#a8edea', to: '#2c7da0', angle: 155 },
  { name: 'Grape', from: '#e0c3fc', to: '#6c5ce7', angle: 140 },
  { name: 'Espresso', from: '#6b4f3f', to: '#241a16', angle: 170 },
  { name: 'Mint', from: '#e8f5d0', to: '#9cc5a1', angle: 150 },
  { name: 'Midnight', from: '#203a5f', to: '#0b1120', angle: 165 },
]

export const PATTERN_COLORS: Array<{ bg: string; fg: string }> = [
  { bg: '#fff8ef', fg: '#e8365d' },
  { bg: '#1b1723', fg: '#ddf06b' },
  { bg: '#e9e1ff', fg: '#6c5ce7' },
  { bg: '#cfdcc4', fg: '#274233' },
  { bg: '#ffe39b', fg: '#c4633f' },
  { bg: '#ffd7e0', fg: '#1b1723' },
]
