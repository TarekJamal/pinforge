import type { ImageFilter } from '../types'

export type ProductTemplateId =
  | 'hero'
  | 'duo'
  | 'trio'
  | 'model'
  | 'beforeafter'
  | 'review'
  | 'bundle'
  | 'promo'

export interface ProductTemplate {
  id: ProductTemplateId
  label: string
  hint: string
}

export const PRODUCT_TEMPLATES: ProductTemplate[] = [
  { id: 'hero', label: 'Product hero', hint: 'One big product, headline up top.' },
  { id: 'duo', label: 'Side by side', hint: 'Two products, two clear captions.' },
  { id: 'trio', label: '3-up collage', hint: 'One hero shot plus two detail frames.' },
  { id: 'model', label: 'Model + product', hint: 'Lifestyle photo with a product card.' },
  { id: 'beforeafter', label: 'Before / after', hint: 'Split panels for a transformation.' },
  { id: 'review', label: 'Review / quote', hint: 'Social proof with a product corner.' },
  { id: 'bundle', label: 'Bundle grid', hint: 'Two to four products in one set.' },
  { id: 'promo', label: 'Promo badge', hint: 'Big badge for a launch or offer.' },
]

export const PRODUCT_TEMPLATE_DEFAULT: ProductTemplateId[] = [
  'hero',
  'duo',
  'trio',
  'review',
]

export interface ProductScene {
  id: string
  label: string
  emoji: string
  prompt: string
  modifier: string
  colors: [string, string]
}

export const PRODUCT_SCENES: ProductScene[] = [
  {
    id: 'studio',
    label: 'Clean studio',
    emoji: '◻️',
    prompt: 'empty seamless studio backdrop, warm plaster wall, soft window light from the left',
    modifier: 'minimal product photography set, neutral tones, gentle shadow, lots of empty space',
    colors: ['#eee7dc', '#d8cbbb'],
  },
  {
    id: 'kitchen',
    label: 'Warm kitchen',
    emoji: '🍋',
    prompt: 'empty sunlit kitchen counter with linen cloth, ceramic bowls and a window',
    modifier: 'warm editorial food photography, soft morning light, shallow depth of field',
    colors: ['#f3e2c7', '#d9b98c'],
  },
  {
    id: 'cafe',
    label: 'Cafe table',
    emoji: '☕',
    prompt: 'empty marble cafe table beside a window, coffee cup and a small vase',
    modifier: 'cozy lifestyle photography, soft daylight, warm neutral palette',
    colors: ['#e8d8c4', '#b79a7c'],
  },
  {
    id: 'park',
    label: 'Sunlit park',
    emoji: '🌳',
    prompt: 'empty sunlit park path with soft green trees and dappled light',
    modifier: 'bright outdoor lifestyle photography, natural light, airy and fresh',
    colors: ['#cfe0b8', '#7fa064'],
  },
  {
    id: 'beach',
    label: 'Beach walk',
    emoji: '🌊',
    prompt: 'empty beach boardwalk at golden hour with soft sand and ocean in the distance',
    modifier: 'sun-washed lifestyle photography, warm highlights, gentle film grain',
    colors: ['#f3dcb8', '#c9a27a'],
  },
  {
    id: 'bedroom',
    label: 'Bedroom nook',
    emoji: '🛏️',
    prompt: 'empty calm bedroom corner with linen bedding, a wooden stool and morning light',
    modifier: 'soft interior photography, warm minimal styling, natural shadows',
    colors: ['#efe4d8', '#c7b3a2'],
  },
  {
    id: 'garden',
    label: 'Flower garden',
    emoji: '🌸',
    prompt: 'empty flower garden with wildflowers, soft greenery and late afternoon light',
    modifier: 'romantic botanical photography, dreamy bokeh, pastel tones',
    colors: ['#f2d9de', '#b9c99a'],
  },
  {
    id: 'school',
    label: 'School hallway',
    emoji: '🎒',
    prompt: 'empty bright school hallway with lockers and soft daylight',
    modifier: 'clean back-to-school editorial photography, fresh colors, wide empty space',
    colors: ['#dbe6ef', '#93aec4'],
  },
  {
    id: 'gym',
    label: 'Gym studio',
    emoji: '🏋️',
    prompt: 'empty minimal gym studio with rubber floor, concrete wall and a bench',
    modifier: 'moody fitness photography, directional light, rich shadows',
    colors: ['#d6d2cc', '#7c7874'],
  },
  {
    id: 'office',
    label: 'Modern office',
    emoji: '💻',
    prompt: 'empty modern office desk with a plant, notebook and soft window light',
    modifier: 'clean workspace photography, neutral palette, calm and bright',
    colors: ['#e3e7e0', '#a7b4a5'],
  },
  {
    id: 'autumn',
    label: 'Autumn street',
    emoji: '🍂',
    prompt: 'empty autumn street with warm leaves, soft haze and golden light',
    modifier: 'cinematic autumn photography, amber tones, gentle film grain',
    colors: ['#e8c39a', '#a96b45'],
  },
  {
    id: 'holiday',
    label: 'Holiday table',
    emoji: '🕯️',
    prompt: 'empty holiday table with evergreen branches, candles and warm bokeh',
    modifier: 'festive editorial photography, warm glow, rich deep greens',
    colors: ['#d8d2b8', '#7d8264'],
  },
  {
    id: 'pastel',
    label: 'Pastel abstract',
    emoji: '🎨',
    prompt: 'empty pastel abstract backdrop with soft curved shapes and gentle gradients',
    modifier: 'modern graphic still life, candy colors, smooth studio light',
    colors: ['#f7dbe4', '#cfd8f2'],
  },
  {
    id: 'bold',
    label: 'Bold color',
    emoji: '🔴',
    prompt: 'empty bold color studio backdrop with a large geometric shape and graphic shadow',
    modifier: 'high-contrast modern product photography, saturated color, crisp light',
    colors: ['#f3c6c1', '#e8365d'],
  },
]

export interface ProductLook {
  id: string
  label: string
  ink: string
  paper: string
  accent: string
  accent2: string
  muted: string
  imageInk: string
  displayFont: string
  bodyFont: string
  overlay: string
  overlayOpacity: number
  filter: ImageFilter
  gradient: [string, string]
}

export const PRODUCT_LOOKS: ProductLook[] = [
  {
    id: 'clean',
    label: 'Clean studio',
    ink: '#1b1723',
    paper: '#fffdf9',
    accent: '#e8365d',
    accent2: '#6c5ce7',
    muted: '#6f6877',
    imageInk: '#fff8ef',
    displayFont: 'poppins',
    bodyFont: 'inter',
    overlay: '#15101c',
    overlayOpacity: 0.24,
    filter: 'none',
    gradient: ['#f7f4ef', '#e9e2d7'],
  },
  {
    id: 'warm',
    label: 'Warm editorial',
    ink: '#2a211b',
    paper: '#fdf7ee',
    accent: '#c26a4a',
    accent2: '#7e8c5a',
    muted: '#7d6c5e',
    imageInk: '#fff8ef',
    displayFont: 'playfair',
    bodyFont: 'inter',
    overlay: '#2a1b12',
    overlayOpacity: 0.3,
    filter: 'warm',
    gradient: ['#f3e2c7', '#d9b98c'],
  },
  {
    id: 'pastel',
    label: 'Soft pastel',
    ink: '#3b2b34',
    paper: '#fbeff2',
    accent: '#c9788f',
    accent2: '#8aa6c9',
    muted: '#85707b',
    imageInk: '#fff8ef',
    displayFont: 'poppins',
    bodyFont: 'inter',
    overlay: '#3a2730',
    overlayOpacity: 0.24,
    filter: 'fade',
    gradient: ['#f7dbe4', '#cfd8f2'],
  },
  {
    id: 'bold',
    label: 'Bold graphic',
    ink: '#1b1723',
    paper: '#ddf06b',
    accent: '#e8365d',
    accent2: '#1b1723',
    muted: '#4e5a1c',
    imageInk: '#fff8ef',
    displayFont: 'archivo',
    bodyFont: 'inter',
    overlay: '#141018',
    overlayOpacity: 0.34,
    filter: 'vivid',
    gradient: ['#ddf06b', '#f7f4ef'],
  },
  {
    id: 'luxe',
    label: 'Dark luxe',
    ink: '#fff8ef',
    paper: '#17131f',
    accent: '#d9b46a',
    accent2: '#8a7bb8',
    muted: '#a79bb4',
    imageInk: '#fff8ef',
    displayFont: 'playfair',
    bodyFont: 'inter',
    overlay: '#0d0912',
    overlayOpacity: 0.42,
    filter: 'warm',
    gradient: ['#17131f', '#2d2438'],
  },
]

export interface ProductRatio {
  id: string
  label: string
  width: number
  height: number
}

export const PRODUCT_RATIOS: ProductRatio[] = [
  { id: 'pin', label: '2:3', width: 1000, height: 1500 },
  { id: 'square', label: '1:1', width: 1000, height: 1000 },
  { id: 'portrait', label: '3:4', width: 1000, height: 1333 },
  { id: 'feed', label: '4:5', width: 1000, height: 1250 },
  { id: 'story', label: '9:16', width: 1080, height: 1920 },
]

export interface BrandKit {
  name: string
  website: string
  logo: string | null
  logoWidth: number
  logoHeight: number
  accent: string
  displayFont: string
  bodyFont: string
  enabled: boolean
}

export const DEFAULT_BRAND: BrandKit = {
  name: '',
  website: '',
  logo: null,
  logoWidth: 0,
  logoHeight: 0,
  accent: '#e8365d',
  displayFont: 'poppins',
  bodyFont: 'inter',
  enabled: true,
}

export function lookById(id: string): ProductLook {
  return PRODUCT_LOOKS.find((look) => look.id === id) ?? PRODUCT_LOOKS[0]
}

export function sceneById(id: string): ProductScene {
  return PRODUCT_SCENES.find((scene) => scene.id === id) ?? PRODUCT_SCENES[0]
}

export function ratioById(id: string): ProductRatio {
  return PRODUCT_RATIOS.find((ratio) => ratio.id === id) ?? PRODUCT_RATIOS[0]
}
