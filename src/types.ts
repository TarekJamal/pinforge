export type TextRole = 'kicker' | 'title' | 'subtitle' | 'body' | 'cta' | 'caption' | 'custom'

export interface BaseElement {
  id: string
  x: number
  y: number
  width: number
  rotation: number
  opacity: number
  locked?: boolean
}

export interface TextElement extends BaseElement {
  type: 'text'
  text: string
  fontFamily: string
  fontSize: number
  fontWeight: number
  italic?: boolean
  underline?: boolean
  uppercase?: boolean
  color: string
  align: 'left' | 'center' | 'right'
  lineHeight: number
  letterSpacing: number
  highlight?: string | null
  shadow?: boolean
  role?: TextRole
}

export type ShapeKind = 'rect' | 'ellipse' | 'line' | 'star'

export interface ShapeElement extends BaseElement {
  type: 'shape'
  shape: ShapeKind
  height: number
  fill: string
  radius: number
  stroke?: string
  strokeWidth?: number
}

export type ImageFilter = 'none' | 'warm' | 'fade' | 'mono' | 'vivid' | 'cool'

export interface ImageElement extends BaseElement {
  type: 'image'
  src: string
  height: number
  fit: 'cover' | 'contain'
  radius: number
  filter: ImageFilter
}

export type PinElement = TextElement | ShapeElement | ImageElement

export type PatternKind = 'dots' | 'grid' | 'arches' | 'checks' | 'waves' | 'stripes' | 'terrazzo'

export type Background =
  | { kind: 'color'; color: string }
  | { kind: 'gradient'; from: string; to: string; angle: number }
  | { kind: 'pattern'; pattern: PatternKind; bg: string; fg: string; scale: number }
  | {
      kind: 'image'
      src: string
      overlay: string
      overlayOpacity: number
    }

export interface PinCopy {
  kicker: string
  title: string
  subtitle: string
  cta: string
  description: string
  hashtags: string[]
}

export interface Doc {
  id: string
  name: string
  width: number
  height: number
  background: Background
  elements: PinElement[]
  caption: PinCopy | null
  updatedAt: number
}
