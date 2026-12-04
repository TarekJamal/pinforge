export interface FontDef {
  id: string
  label: string
  stack: string
  category: 'Sans' | 'Serif' | 'Display' | 'Script'
  weights: number[]
  defaultWeight: number
}

export const FONTS: FontDef[] = [
  {
    id: 'inter',
    label: 'Inter',
    stack: "'Inter', ui-sans-serif, system-ui, sans-serif",
    category: 'Sans',
    weights: [400, 500, 600, 700, 800],
    defaultWeight: 600,
  },
  {
    id: 'poppins',
    label: 'Poppins',
    stack: "'Poppins', ui-sans-serif, system-ui, sans-serif",
    category: 'Sans',
    weights: [500, 600, 700, 800],
    defaultWeight: 700,
  },
  {
    id: 'archivo',
    label: 'Archivo Black',
    stack: "'Archivo Black', Impact, sans-serif",
    category: 'Display',
    weights: [400],
    defaultWeight: 400,
  },
  {
    id: 'bebas',
    label: 'Bebas Neue',
    stack: "'Bebas Neue', Impact, sans-serif",
    category: 'Display',
    weights: [400],
    defaultWeight: 400,
  },
  {
    id: 'playfair',
    label: 'Playfair Display',
    stack: "'Playfair Display', Georgia, serif",
    category: 'Serif',
    weights: [400, 500, 600, 700, 800, 900],
    defaultWeight: 800,
  },
  {
    id: 'caveat',
    label: 'Caveat',
    stack: "'Caveat', 'Comic Sans MS', cursive",
    category: 'Script',
    weights: [500, 600, 700],
    defaultWeight: 700,
  },
]

export function fontById(id: string): FontDef {
  return FONTS.find((f) => f.id === id) ?? FONTS[0]
}

export function fontStack(id: string): string {
  return fontById(id).stack
}

export function fontIdFromStack(stack: string): string {
  return FONTS.find((f) => f.stack === stack)?.id ?? 'inter'
}
