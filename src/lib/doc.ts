import type {
  Background,
  Doc,
  ImageElement,
  PinCopy,
  PinElement,
  ShapeElement,
  ShapeKind,
  TextElement,
  TextRole,
} from '../types'
import { fontStack } from '../data/fonts'
import { getTemplate, BLANK_TEMPLATE, type Template } from '../data/templates'
import { TEXT_PRESETS } from '../data/presets'
import { uid } from './utils'

export const DEFAULT_WIDTH = 1000
export const DEFAULT_HEIGHT = 1500
const CREAM = '#fff8ef'
const INK = '#1b1723'

function remap(elements: PinElement[]): PinElement[] {
  return elements.map((el) => ({ ...el, id: uid(el.type[0]) }))
}

export function docFromTemplate(template: Template): Doc {
  return {
    id: uid('doc'),
    name: template.name,
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    background: structuredClone(template.background),
    elements: remap(structuredClone(template.elements)),
    caption: null,
    updatedAt: Date.now(),
  }
}

export function blankDoc(): Doc {
  return docFromTemplate(BLANK_TEMPLATE)
}

export function defaultDoc(): Doc {
  return docFromTemplate(getTemplate('statement') ?? BLANK_TEMPLATE)
}

interface NewTextOptions {
  presetId?: string
  text?: string
  role?: TextRole
}

export function makeText(doc: Doc, options: NewTextOptions = {}): TextElement {
  const preset = TEXT_PRESETS.find((p) => p.id === options.presetId) ?? TEXT_PRESETS[1]
  const scale = doc.width / 1000
  const width = Math.round(Math.min(doc.width * 0.78, 760) / scale) * scale
  const seed = (doc.elements.length % 5) * 14
  const ink = readableInk(doc.background)
  const presetColor = preset.style.color ?? '#1b1723'
  const presetLum = luminance(presetColor)
  const backgroundIsDark = ink === CREAM
  const color =
    (backgroundIsDark && presetLum < 0.32) || (!backgroundIsDark && presetLum > 0.82)
      ? ink
      : presetColor
  return {
    id: uid('t'),
    type: 'text',
    x: Math.round((doc.width - width) / 2),
    y: Math.round(doc.height * 0.3 + seed),
    width: Math.round(width),
    rotation: 0,
    opacity: 1,
    fontFamily: fontStack('inter'),
    fontWeight: 500,
    align: 'left',
    lineHeight: 1.4,
    letterSpacing: 0,
    role: options.role ?? 'custom',
    ...preset.style,
    color,
    text: options.text ?? preset.style.text,
    fontSize: Math.round((preset.style.fontSize ?? 40) * Math.min(1, scale + 0.12)),
  }
}

export function makeShape(doc: Doc, shape: ShapeKind): ShapeElement {
  const isLine = shape === 'line'
  const width = Math.round(doc.width * (isLine ? 0.5 : 0.34))
  const height = isLine ? 8 : Math.round(width * (shape === 'star' ? 1 : 0.72))
  return {
    id: uid('s'),
    type: 'shape',
    shape,
    x: Math.round((doc.width - width) / 2),
    y: Math.round((doc.height - height) / 2),
    width,
    height,
    rotation: 0,
    opacity: 1,
    fill: '#e8365d',
    radius: shape === 'rect' ? 18 : 0,
  }
}

export function makeImage(doc: Doc, src: string, naturalW: number, naturalH: number): ImageElement {
  const maxW = doc.width * 0.62
  const maxH = doc.height * 0.55
  const scale = Math.min(maxW / naturalW, maxH / naturalH, 1)
  const width = Math.round(naturalW * scale)
  const height = Math.round(naturalH * scale)
  return {
    id: uid('i'),
    type: 'image',
    src,
    x: Math.round((doc.width - width) / 2),
    y: Math.round((doc.height - height) / 2),
    width,
    height,
    rotation: 0,
    opacity: 1,
    fit: 'cover',
    radius: 18,
    filter: 'none',
  }
}

export function makeSticker(doc: Doc, emoji: string): TextElement {
  const size = Math.round(doc.width * 0.16)
  return {
    id: uid('t'),
    type: 'text',
    x: Math.round((doc.width - size) / 2),
    y: Math.round((doc.height - size) / 2),
    width: size,
    rotation: 0,
    opacity: 1,
    text: emoji,
    fontFamily: "'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
    fontSize: Math.round(size * 0.85),
    fontWeight: 400,
    color: '#1b1723',
    align: 'center',
    lineHeight: 1.15,
    letterSpacing: 0,
    role: 'custom',
  }
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return 0.5
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function readableInk(bg: Background): string {
  if (bg.kind === 'color') return luminance(bg.color) < 0.45 ? CREAM : INK
  if (bg.kind === 'gradient') {
    return (luminance(bg.from) + luminance(bg.to)) / 2 < 0.5 ? CREAM : INK
  }
  if (bg.kind === 'pattern') return luminance(bg.bg) < 0.45 ? CREAM : INK
  return CREAM
}

function addRoleLayer(doc: Doc, role: TextRole, copy: PinCopy, existing: PinElement[]): PinElement[] {
  const ink = readableInk(doc.background)
  const base = docFromTemplate(BLANK_TEMPLATE)
  void base
  if (role === 'kicker') {
    return [
      ...existing,
      {
        ...makeText(doc, { role, text: copy.kicker || 'A LITTLE INSPIRATION' }),
        x: Math.round(doc.width * 0.08),
        y: Math.round(doc.height * 0.1),
        width: Math.round(doc.width * 0.84),
        fontFamily: fontStack('inter'),
        fontSize: Math.round(doc.width * 0.022),
        fontWeight: 600,
        letterSpacing: Math.round(doc.width * 0.005),
        uppercase: true,
        color: ink,
        align: 'left',
      },
    ]
  }
  if (role === 'title') {
    return [
      ...existing,
      {
        ...makeText(doc, { role, text: copy.title }),
        x: Math.round(doc.width * 0.075),
        y: Math.round(doc.height * 0.28),
        width: Math.round(doc.width * 0.85),
        fontFamily: fontStack('playfair'),
        fontSize: Math.round(doc.width * 0.105),
        fontWeight: 800,
        lineHeight: 0.99,
        color: ink,
        align: 'left',
        shadow: doc.background.kind === 'image',
      },
    ]
  }
  if (role === 'subtitle') {
    return [
      ...existing,
      {
        ...makeText(doc, { role, text: copy.subtitle }),
        x: Math.round(doc.width * 0.075),
        y: Math.round(doc.height * 0.55),
        width: Math.round(doc.width * 0.7),
        fontFamily: fontStack('inter'),
        fontSize: Math.round(doc.width * 0.032),
        fontWeight: 400,
        lineHeight: 1.45,
        color: ink,
        align: 'left',
        shadow: doc.background.kind === 'image',
      },
    ]
  }
  return [
    ...existing,
    {
      ...makeText(doc, { role, text: copy.cta }),
      x: Math.round(doc.width * 0.075),
      y: Math.round(doc.height * 0.82),
      width: Math.round(doc.width * 0.55),
      fontFamily: fontStack('inter'),
      fontSize: Math.round(doc.width * 0.024),
      fontWeight: 700,
      letterSpacing: 1,
      color: ink,
      align: 'left',
      underline: true,
      shadow: doc.background.kind === 'image',
    },
  ]
}

/** Measure how many lines a string wraps to inside a box, using the real font. */
function wrappedLineCount(text: string, font: string, maxWidth: number): number {
  const ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null
  if (!ctx) return text.split('\n').length
  ctx.font = font
  let lines = 0
  for (const paragraph of text.split('\n')) {
    const words = paragraph.split(/\s+/).filter(Boolean)
    if (words.length === 0) {
      lines += 1
      continue
    }
    lines += 1
    let current = words[0]
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate
      } else {
        lines += 1
        current = words[i]
      }
    }
  }
  return lines
}

/**
 * Shrink copy until it fits the vertical space before the next layer, so
 * applying a longer AI headline never overlaps the subtitle underneath it.
 */
function fitTextSize(el: TextElement, doc: Doc, text: string, minRatio: number): number {
  const nextBelow = doc.elements
    .filter(
      (e) =>
        e.id !== el.id &&
        e.y > el.y + 40 &&
        e.x < el.x + el.width &&
        e.x + (e.width || 0) > el.x,
    )
    .sort((a, b) => a.y - b.y)[0]
  const available = Math.max(
    120,
    (nextBelow ? nextBelow.y : doc.height - 80) - el.y - 40,
  )
  const lineHeight = el.lineHeight || 1.1
  const minSize = Math.max(20, Math.round(doc.width * minRatio))
  const fontFor = (size: number) => `${el.fontWeight} ${size}px ${el.fontFamily}`
  const measureWidth = el.width * 0.97
  let size = el.fontSize
  while (size > minSize) {
    const lines = wrappedLineCount(text, fontFor(size), measureWidth)
    if (lines * size * lineHeight <= available) break
    size -= 2
  }
  return Math.round(size)
}

export function applyCopy(doc: Doc, copy: PinCopy): Doc {
  let elements = doc.elements
  const roles: TextRole[] = ['kicker', 'title', 'subtitle', 'cta']
  for (const role of roles) {
    const matches = elements.filter(
      (e): e is TextElement => e.type === 'text' && e.role === role,
    )
    if (matches.length === 0) {
      elements = addRoleLayer(doc, role, copy, elements)
      continue
    }
    const target = matches[0]
    const value =
      role === 'title'
        ? copy.title
        : role === 'kicker'
          ? copy.kicker
          : role === 'subtitle'
            ? copy.subtitle
            : copy.cta
    let fontSize = target.fontSize
    if (role === 'title') fontSize = fitTextSize(target, doc, value, 0.04)
    if (role === 'subtitle') fontSize = fitTextSize(target, doc, value, 0.024)
    elements = elements.map((e) =>
      e.id === target.id && e.type === 'text' ? { ...e, text: value, fontSize } : e,
    )
  }

  // Free-form body paragraphs (no role) should follow the new topic too,
  // otherwise a template keeps selling its old recipe after AI copy is applied.
  const body = bodyFromDescription(copy)
  elements = elements.map((e) => {
    if (e.type !== 'text' || e.role || e.text.trim().length < 60 || body.length < 40) return e
    return { ...e, text: body, fontSize: fitTextSize(e, doc, body, 0.018) }
  })

  return { ...doc, elements, caption: copy, updatedAt: Date.now() }
}

function bodyFromDescription(copy: PinCopy): string {
  let clean = copy.description.replace(/#[\w-]+/g, '').replace(/\s+/g, ' ').trim()
  const stripPrefix = (prefix: string) => {
    const p = prefix.replace(/\s+/g, ' ').replace(/[.!?]+$/, '').trim()
    if (p.length < 8) return
    if (clean.toLowerCase().startsWith(p.toLowerCase())) {
      clean = clean.slice(p.length).replace(/^[\s.!?—–:-]+/, '')
    }
  }
  stripPrefix(copy.title)
  stripPrefix(copy.subtitle)

  const cta = copy.cta.replace(/[→←]+$/, '').replace(/\s+/g, ' ').trim()
  const withoutArrow = clean.replace(/[→←\s]+$/, '')
  if (cta.length >= 6 && withoutArrow.toLowerCase().endsWith(cta.toLowerCase())) {
    clean = withoutArrow.slice(0, withoutArrow.length - cta.length).replace(/[\s,;:.-]+$/, '')
  }

  const clipped =
    clean.length <= 210
      ? clean
      : (() => {
          const cut = clean.slice(0, 210)
          const at = cut.lastIndexOf(' ')
          return cut.slice(0, at > 80 ? at : 210)
        })()
  return clipped
    .replace(/[\s,;:.-]+$/, '')
    .replace(/\s+(and|or|but|with|for|the|a|an|to|of|in|on|at|from|that|which)$/i, '')
    .replace(/([^.!?])$/, '$1.')
}
