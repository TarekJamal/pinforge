import type { TextElement } from '../types'
import { fontStack } from './fonts'

export interface TextPreset {
  id: string
  label: string
  sample: string
  style: Partial<TextElement> & { text: string }
}

export const TEXT_PRESETS: TextPreset[] = [
  {
    id: 'display',
    label: 'Big display',
    sample: 'Make it bold',
    style: {
      text: 'Make it bold',
      fontFamily: fontStack('archivo'),
      fontSize: 96,
      fontWeight: 400,
      lineHeight: 1,
      letterSpacing: 0,
      color: '#1b1723',
    },
  },
  {
    id: 'heading',
    label: 'Heading',
    sample: 'A strong headline',
    style: {
      text: 'A strong headline',
      fontFamily: fontStack('playfair'),
      fontSize: 72,
      fontWeight: 800,
      lineHeight: 1.08,
      color: '#1b1723',
    },
  },
  {
    id: 'subhead',
    label: 'Subhead',
    sample: 'One clear supporting line',
    style: {
      text: 'One clear supporting line',
      fontFamily: fontStack('inter'),
      fontSize: 34,
      fontWeight: 500,
      lineHeight: 1.4,
      color: '#1b1723',
    },
  },
  {
    id: 'body',
    label: 'Body',
    sample: 'A little more detail goes here. Keep it short, useful, and easy to read.',
    style: {
      text: 'A little more detail goes here. Keep it short, useful, and easy to read.',
      fontFamily: fontStack('inter'),
      fontSize: 26,
      fontWeight: 400,
      lineHeight: 1.55,
      color: '#3a3440',
    },
  },
  {
    id: 'kicker',
    label: 'Kicker',
    sample: 'THE SMALL LABEL',
    style: {
      text: 'THE SMALL LABEL',
      fontFamily: fontStack('inter'),
      fontSize: 22,
      fontWeight: 600,
      letterSpacing: 5,
      lineHeight: 1.4,
      uppercase: true,
      color: '#1b1723',
    },
  },
  {
    id: 'script',
    label: 'Script accent',
    sample: 'a little magic',
    style: {
      text: 'a little magic',
      fontFamily: fontStack('caveat'),
      fontSize: 88,
      fontWeight: 700,
      lineHeight: 1,
      color: '#1b1723',
    },
  },
]

export const SHAPES: Array<{
  id: 'rect' | 'ellipse' | 'line' | 'star'
  label: string
  preview: string
}> = [
  { id: 'rect', label: 'Rectangle', preview: '▭' },
  { id: 'ellipse', label: 'Circle', preview: '●' },
  { id: 'line', label: 'Line', preview: '━' },
  { id: 'star', label: 'Star', preview: '★' },
]

export const STICKERS = [
  '✨', '🌿', '🌸', '☕', '🍋', '🥐', '🍓', '🥑',
  '💌', '📌', '🕯️', '🌞', '🌙', '⭐', '💫', '🫶',
  '✅', '👉', '🔥', '💡', '🎧', '📷', '🖊️', '📖',
]

export interface PinSize {
  label: string
  width: number
  height: number
  note: string
}

export const PIN_SIZES: PinSize[] = [
  { label: 'Pinterest pin', width: 1000, height: 1500, note: '2:3 · the classic' },
  { label: 'Square', width: 1000, height: 1000, note: '1:1 · feed-friendly' },
  { label: 'Story', width: 1080, height: 1920, note: '9:16 · full screen' },
  { label: 'Long pin', width: 1000, height: 2100, note: 'Tall · more room' },
  { label: 'Landscape', width: 1200, height: 628, note: 'Link preview' },
]

export const AI_BG_STYLES = [
  { id: 'warm', label: 'Warm minimal', modifier: 'warm neutral tones, soft natural light, minimalist editorial photography, subtle grain' },
  { id: 'airy', label: 'Airy bright', modifier: 'bright airy natural light, pastel tones, clean minimal composition, high key photography' },
  { id: 'moody', label: 'Moody', modifier: 'moody cinematic lighting, deep shadows, rich colors, editorial photography' },
  { id: 'retro', label: 'Retro print', modifier: 'retro 1970s print aesthetic, warm faded film colors, paper texture' },
  { id: 'floral', label: 'Soft floral', modifier: 'soft botanical still life, delicate flowers, romantic natural light, dreamy' },
  { id: 'abstract', label: 'Abstract', modifier: 'abstract organic shapes, smooth gradients, modern art direction, minimal' },
] as const

export const AI_BG_PROMPTS = [
  'sunlit linen table with a coffee cup and eucalyptus',
  'wildflower meadow at golden hour, soft focus',
  'quiet reading nook with a stack of books and warm lamp',
  'flat lay of fresh lemons and a linen napkin',
  'minimal ceramic vase on a plaster pedestal',
  'ocean waves at dusk, soft film grain',
  'cozy knit blanket and open journal in morning light',
  'ripe strawberries on a pale pink background',
]

export const TONES = [
  { id: 'friendly', label: 'Friendly' },
  { id: 'bold', label: 'Bold' },
  { id: 'cozy', label: 'Cozy' },
  { id: 'luxe', label: 'Elevated' },
  { id: 'playful', label: 'Playful' },
] as const

export const GOALS = [
  { id: 'traffic', label: 'Grow blog traffic' },
  { id: 'sales', label: 'Sell a product' },
  { id: 'email', label: 'Get email signups' },
  { id: 'followers', label: 'Grow followers' },
  { id: 'saves', label: 'Get saves & shares' },
] as const

export const FORMATS = [
  { id: 'auto', label: 'Auto' },
  { id: 'howto', label: 'How-to' },
  { id: 'listicle', label: 'Listicle' },
  { id: 'guide', label: 'Guide' },
  { id: 'quote', label: 'Quote' },
  { id: 'product', label: 'Product' },
] as const
