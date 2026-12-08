import type {
  Background,
  Doc,
  ImageElement,
  PinCopy,
  PinElement,
  ShapeElement,
  TextElement,
  TextRole,
} from '../types'
import { fontStack } from '../data/fonts'
import {
  PRODUCT_TEMPLATES,
  type BrandKit,
  type ProductLook,
  type ProductRatio,
  type ProductTemplateId,
} from '../data/product'
import { uid } from './utils'

export interface ProductAsset {
  id: string
  name: string
  role: 'product' | 'model'
  src: string
  width: number
  height: number
  cutoutSrc: string | null
  cutoutWidth: number
  cutoutHeight: number
  useCutout: boolean
  cutoutRemoved: number
}

export function cleanProductName(value: string): string {
  const clean = value
    .replace(/\.[a-z0-9]{2,5}$/i, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^(img|image|photo|product|untitled)[\s-]*/i, '')
    .trim()
  if (!clean) return 'Everyday Essential'
  return clean
    .split(' ')
    .slice(0, 6)
    .map((word) => (word.length > 2 ? word.charAt(0).toUpperCase() + word.slice(1) : word))
    .join(' ')
}

function shortName(value: string, max = 4): string {
  return cleanProductName(value).split(' ').slice(0, max).join(' ')
}

function trimWords(value: string, max: number): string {
  const words = value.trim().split(/\s+/)
  return words.length > max ? words.slice(0, max).join(' ') : value.trim()
}

function hashed(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 24)
}

export interface ProductCopyInput {
  products: ProductAsset[]
  keywords: string
}

export function buildProductCopies({ products, keywords }: ProductCopyInput, seed = 0): PinCopy[] {
  const names = products.map((product) => cleanProductName(product.name))
  const primary = shortName(names[0] ?? 'Everyday Essential', 4).replace(/^the\s+/i, '')
  const list = names.slice(0, 3)
  const keywordList = keywords
    .split(/[,;\n]+/)
    .map((k) => k.trim())
    .filter(Boolean)
  const primaryKeyword = keywordList[0] ?? ''
  const label = primaryKeyword ? primaryKeyword.toLowerCase() : 'everyday essentials'
  const titleSeeds = [
    `The ${primary} You'll Reach For Daily`,
    `${primary}, Made for Real Life`,
    `A Better Way to Style ${primary}`,
    `Meet the ${primary} Everyone Saves`,
  ]
  const kickers = ['NEW IN', 'THE EVERYDAY EDIT', 'SMALL BATCH', 'SAVE THIS FIND']
  const ctas = ['Shop the full edit →', 'See the details →', 'Shop the set →', 'Save this find →']
  const subtitles = [
    `${list.join(' · ') || primary} — ${label}, styled to earn their spot.`,
    `A closer look at ${list[0] || primary}${primaryKeyword ? `, made for ${label}` : ''}.`,
    `${primaryKeyword ? primaryKeyword.replace(/\b\w/g, (c) => c.toUpperCase()) : 'Everyday pieces'}, styled simply. Save this for later.`,
    `The details, the fit, and why ${primary} is worth the spot.`,
  ]

  const tags = new Set<string>()
  for (const keyword of keywordList.slice(0, 3)) {
    const tag = hashed(keyword)
    if (tag.length > 2) tags.add(`#${tag}`)
  }
  for (const name of names.slice(0, 2)) {
    for (const word of name.toLowerCase().split(/[^a-z0-9]+/)) {
      if (word.length > 3) tags.add(`#${word}`)
    }
  }
  for (const tag of ['#shopsmall', '#pinterestfinds', '#newfinds', '#everydaystyle', '#giftideas']) {
    if (tags.size < 7) tags.add(tag)
  }
  const hashtags = [...tags].slice(0, 7)

  const rotate = <T,>(items: T[]): T[] => {
    const offset = Math.abs(seed) % items.length
    return items.map((_, index) => items[(index + offset) % items.length])
  }
  const titleSet = rotate(titleSeeds)
  const kickerSet = rotate(kickers)
  const subtitleSet = rotate(subtitles)
  const ctaSet = rotate(ctas)

  return titleSet.map((title, index) => {
    const subtitle = subtitleSet[index]
    const cta = ctaSet[index]
    const description = trimOver(
      `${title}. ${subtitle} Inside: ${list.join(', ') || primary}${primaryKeyword ? `, and more ${label}` : ''}. Save this pin for your next find. ${hashtags.slice(0, 3).join(' ')}`,
      300,
    )
    return {
      kicker: kickerSet[index],
      title: trimWords(title, 8),
      subtitle,
      cta,
      description,
      hashtags,
    }
  })
}

function trimOver(value: string, max: number): string {
  if (value.length <= max) return value
  const cut = value.slice(0, max)
  const at = cut.lastIndexOf(' ')
  return `${cut.slice(0, at > 80 ? at : max).replace(/[\s,;:.-]+$/, '')}.`
}

function luminance(hex: string): number {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return 0.5
  const r = parseInt(clean.slice(0, 2), 16) / 255
  const g = parseInt(clean.slice(2, 4), 16) / 255
  const b = parseInt(clean.slice(4, 6), 16) / 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrastOn(hex: string): string {
  return luminance(hex) > 0.62 ? '#1b1723' : '#fff8ef'
}

function contain(srcW: number, srcH: number, boxW: number, boxH: number) {
  const scale = Math.min(boxW / Math.max(1, srcW), boxH / Math.max(1, srcH))
  return { width: Math.max(1, srcW * scale), height: Math.max(1, srcH * scale) }
}

interface Ctx {
  W: number
  H: number
  m: number
  radius: number
  look: ProductLook
  brand: BrandKit
  copy: PinCopy
  products: ProductAsset[]
  model: ProductAsset | null
  bgIsImage: boolean
  bgSrc: string | null
  ink: string
  cardInk: string
  accent: string
  accent2: string
  display: string
  body: string
  template: ProductTemplateId
}

interface TextSpec {
  x: number
  y: number
  width: number
  text: string
  font: string
  size: number
  weight?: number
  color: string
  align?: 'left' | 'center' | 'right'
  lineHeight?: number
  letterSpacing?: number
  uppercase?: boolean
  shadow?: boolean
  role?: TextRole
  opacity?: number
}

function text(spec: TextSpec): TextElement {
  return {
    id: uid('t'),
    type: 'text',
    x: spec.x,
    y: spec.y,
    width: spec.width,
    rotation: 0,
    opacity: spec.opacity ?? 1,
    text: spec.text,
    fontFamily: fontStack(spec.font),
    fontSize: Math.round(spec.size),
    fontWeight: spec.weight ?? 500,
    color: spec.color,
    align: spec.align ?? 'left',
    lineHeight: spec.lineHeight ?? 1.3,
    letterSpacing: spec.letterSpacing ?? 0,
    uppercase: spec.uppercase,
    shadow: spec.shadow,
    role: spec.role,
  }
}

interface ShapeSpec {
  x: number
  y: number
  width: number
  height: number
  fill: string
  radius?: number
  shape?: 'rect' | 'ellipse' | 'line' | 'star'
  stroke?: string
  strokeWidth?: number
  opacity?: number
}

function shape(spec: ShapeSpec): ShapeElement {
  return {
    id: uid('s'),
    type: 'shape',
    shape: spec.shape ?? 'rect',
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height: spec.height,
    rotation: 0,
    opacity: spec.opacity ?? 1,
    fill: spec.fill,
    radius: spec.radius ?? 0,
    stroke: spec.stroke,
    strokeWidth: spec.strokeWidth,
  }
}

interface ImageSpec {
  src: string
  x: number
  y: number
  width: number
  height: number
  fit?: 'cover' | 'contain'
  radius?: number
  filter?: ImageElement['filter']
  opacity?: number
}

function image(spec: ImageSpec): ImageElement {
  return {
    id: uid('i'),
    type: 'image',
    src: spec.src,
    x: spec.x,
    y: spec.y,
    width: spec.width,
    height: spec.height,
    rotation: 0,
    opacity: spec.opacity ?? 1,
    fit: spec.fit ?? 'cover',
    radius: spec.radius ?? 0,
    filter: spec.filter ?? 'none',
  }
}

function displayAsset(asset: ProductAsset) {
  const cutout = asset.useCutout && asset.cutoutSrc
  return cutout
    ? {
        src: asset.cutoutSrc as string,
        width: asset.cutoutWidth,
        height: asset.cutoutHeight,
        cutout: true,
      }
    : { src: asset.src, width: asset.width, height: asset.height, cutout: false }
}

/** A rounded catalogue card with the product fitted inside. */
function productCard(
  ctx: Ctx,
  asset: ProductAsset,
  x: number,
  y: number,
  width: number,
  height: number,
  options: { pad?: number; filter?: ImageElement['filter'] } = {},
): PinElement[] {
  const shown = displayAsset(asset)
  const pad = options.pad ?? Math.round(Math.min(width, height) * 0.075)
  const elements: PinElement[] = [
    shape({
      x: x + Math.max(4, width * 0.012),
      y: y + Math.max(6, height * 0.018),
      width,
      height,
      fill: '#1b1723',
      radius: ctx.radius,
      opacity: 0.1,
    }),
    shape({
      x,
      y,
      width,
      height,
      fill: ctx.look.paper,
      radius: ctx.radius,
      opacity: 0.97,
    }),
  ]
  if (shown.cutout) {
    const fit = contain(shown.width, shown.height, width - pad * 2, height - pad * 2)
    elements.push(
      image({
        src: shown.src,
        x: x + (width - fit.width) / 2,
        y: y + (height - fit.height) / 2,
        width: fit.width,
        height: fit.height,
        fit: 'contain',
        filter: options.filter,
      }),
    )
  } else {
    elements.push(
      image({
        src: shown.src,
        x: x + pad * 0.45,
        y: y + pad * 0.45,
        width: width - pad * 0.9,
        height: height - pad * 0.9,
        fit: 'cover',
        radius: Math.max(0, ctx.radius - 4),
        filter: options.filter,
      }),
    )
  }
  return elements
}

function brandFooter(ctx: Ctx): PinElement[] {
  const { brand, W, H, m, ink, body } = ctx
  if (!brand.enabled || (!brand.name && !brand.website && !brand.logo)) return []
  const y = H * 0.958
  const elements: PinElement[] = []
  let textX = m
  if (brand.logo && brand.logoWidth) {
    const fit = contain(brand.logoWidth, brand.logoHeight, W * 0.13, H * 0.022)
    elements.push(
      image({
        src: brand.logo,
        x: m,
        y: y - fit.height / 2,
        width: fit.width,
        height: fit.height,
        fit: 'contain',
      }),
    )
    textX = m + fit.width + W * 0.018
  }
  if (brand.name) {
    elements.push(
      text({
        x: textX,
        y,
        width: W * 0.55,
        text: brand.name,
        font: body,
        size: W * 0.0135,
        weight: 600,
        color: ink,
        opacity: 0.72,
      }),
    )
  }
  if (brand.website) {
    elements.push(
      text({
        x: m,
        y,
        width: W - m * 2,
        text: brand.website,
        font: body,
        size: W * 0.0125,
        weight: 500,
        color: ink,
        align: 'right',
        opacity: 0.62,
      }),
    )
  }
  return elements
}

function kicker(ctx: Ctx, y: number, value?: string): PinElement[] {
  return [
    text({
      x: ctx.m,
      y,
      width: ctx.W - ctx.m * 2,
      text: value ?? ctx.copy.kicker,
      font: ctx.body,
      size: ctx.W * 0.02,
      weight: 600,
      color: ctx.accent,
      uppercase: true,
      letterSpacing: ctx.W * 0.004,
      role: 'kicker',
      shadow: ctx.bgIsImage,
    }),
  ]
}

function headline(ctx: Ctx, y: number, size: number, width = 0.86): PinElement[] {
  return [
    text({
      x: ctx.m,
      y,
      width: ctx.W * width,
      text: ctx.copy.title,
      font: ctx.display,
      size: ctx.W * size,
      weight: ctx.display === 'archivo' ? 400 : 700,
      color: ctx.ink,
      lineHeight: 0.99,
      role: 'title',
      shadow: ctx.bgIsImage,
    }),
  ]
}

function ctaPill(ctx: Ctx, y: number, width = 0.46): PinElement[] {
  const w = ctx.W * width
  const h = ctx.H * 0.055
  return [
    shape({
      x: ctx.m,
      y,
      width: w,
      height: h,
      fill: ctx.accent,
      radius: h / 2,
    }),
    text({
      x: ctx.m,
      y: y + h * 0.24,
      width: w,
      text: ctx.copy.cta,
      font: ctx.body,
      size: ctx.W * 0.022,
      weight: 700,
      color: contrastOn(ctx.accent),
      align: 'center',
      role: 'cta',
      letterSpacing: ctx.W * 0.001,
    }),
  ]
}

function primaryProduct(ctx: Ctx): ProductAsset {
  return ctx.products[0]
}

function primaryProductName(ctx: Ctx): string {
  return cleanProductName(primaryProduct(ctx).name)
}

function productAt(ctx: Ctx, index: number): ProductAsset {
  return ctx.products[index % ctx.products.length] ?? primaryProduct(ctx)
}

function hero(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  elements.push(
    shape({
      x: ctx.W * 0.78,
      y: ctx.H * 0.04,
      width: ctx.W * 0.2,
      height: ctx.W * 0.2,
      fill: ctx.accent2,
      shape: 'ellipse',
      opacity: 0.16,
    }),
  )
  elements.push(...kicker(ctx, ctx.H * 0.055))
  elements.push(...headline(ctx, ctx.H * 0.095, 0.09))
  const box = {
    x: ctx.W * 0.13,
    y: ctx.H * 0.38,
    w: ctx.W * 0.74,
    h: ctx.H * 0.4,
  }
  elements.push(...productCard(ctx, primaryProduct(ctx), box.x, box.y, box.w, box.h))
  elements.push(...ctaPill(ctx, ctx.H * 0.845))
  elements.push(...brandFooter(ctx))
  return elements
}

function duo(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  elements.push(...kicker(ctx, ctx.H * 0.055))
  elements.push(...headline(ctx, ctx.H * 0.09, 0.072))
  const gap = ctx.W * 0.03
  const cardW = (ctx.W - ctx.m * 2 - gap) / 2
  const cardH = ctx.H * 0.31
  const first = primaryProduct(ctx)
  const second = productAt(ctx, 1)
  elements.push(...productCard(ctx, first, ctx.m, ctx.H * 0.36, cardW, cardH))
  elements.push(
    ...productCard(ctx, second, ctx.m + cardW + gap, ctx.H * 0.36, cardW, cardH),
  )
  elements.push(
    text({
      x: ctx.m,
      y: ctx.H * 0.69,
      width: cardW,
      text: trimWords(cleanProductName(first.name), 3).toUpperCase(),
      font: ctx.body,
      size: ctx.W * 0.016,
      weight: 600,
      color: ctx.ink,
      align: 'center',
      letterSpacing: ctx.W * 0.002,
      opacity: 0.78,
      shadow: ctx.bgIsImage,
    }),
    text({
      x: ctx.m + cardW + gap,
      y: ctx.H * 0.69,
      width: cardW,
      text:
        ctx.products.length > 1
          ? trimWords(cleanProductName(second.name), 3).toUpperCase()
          : 'THE DETAIL',
      font: ctx.body,
      size: ctx.W * 0.016,
      weight: 600,
      color: ctx.ink,
      align: 'center',
      letterSpacing: ctx.W * 0.002,
      opacity: 0.78,
      shadow: ctx.bgIsImage,
    }),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.845))
  elements.push(...brandFooter(ctx))
  return elements
}

function trio(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  elements.push(...kicker(ctx, ctx.H * 0.05))
  elements.push(...headline(ctx, ctx.H * 0.083, 0.062))
  elements.push(
    ...productCard(
      ctx,
      primaryProduct(ctx),
      ctx.W * 0.1,
      ctx.H * 0.3,
      ctx.W * 0.8,
      ctx.H * 0.32,
    ),
  )
  const smallW = ctx.W * 0.36
  const smallH = ctx.H * 0.18
  elements.push(
    ...productCard(ctx, productAt(ctx, 1), ctx.W * 0.08, ctx.H * 0.65, smallW, smallH),
  )
  elements.push(
    ...productCard(ctx, productAt(ctx, 2), ctx.W * 0.56, ctx.H * 0.65, smallW, smallH),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.865))
  elements.push(...brandFooter(ctx))
  return elements
}

function modelLayout(ctx: Ctx): PinElement[] {
  if (!ctx.model) return hero(ctx)
  const elements: PinElement[] = []
  elements.push(...kicker(ctx, ctx.H * 0.07))
  elements.push(...headline(ctx, ctx.H * 0.105, 0.066, 0.45))
  elements.push(
    text({
      x: ctx.m,
      y: ctx.H * 0.4,
      width: ctx.W * 0.4,
      text: ctx.copy.subtitle,
      font: ctx.body,
      size: ctx.W * 0.026,
      weight: 400,
      color: ctx.ink,
      lineHeight: 1.45,
      role: 'subtitle',
      shadow: ctx.bgIsImage,
    }),
  )
  const shown = displayAsset(ctx.model)
  if (shown.cutout) {
    const fit = contain(shown.width, shown.height, ctx.W * 0.48, ctx.H * 0.68)
    elements.push(
      shape({
        x: ctx.W * 0.5 + (ctx.W * 0.46 - fit.width * 0.7) / 2,
        y: ctx.H * 0.16 + fit.height - ctx.H * 0.012,
        width: fit.width * 0.7,
        height: ctx.H * 0.032,
        fill: '#1b1723',
        shape: 'ellipse',
        opacity: 0.12,
      }),
      image({
        src: shown.src,
        x: ctx.W * 0.5 + (ctx.W * 0.46 - fit.width) / 2,
        y: ctx.H * 0.16,
        width: fit.width,
        height: fit.height,
        fit: 'contain',
      }),
    )
  } else {
    elements.push(
      ...productCard(
        ctx,
        ctx.model,
        ctx.W * 0.47,
        ctx.H * 0.16,
        ctx.W * 0.48,
        ctx.H * 0.62,
        { pad: ctx.W * 0.012 },
      ),
    )
  }
  elements.push(
    text({
      x: ctx.m,
      y: ctx.H * 0.6,
      width: ctx.W * 0.34,
      text: 'SHOP THE LOOK',
      font: ctx.body,
      size: ctx.W * 0.014,
      weight: 600,
      color: ctx.accent,
      uppercase: true,
      letterSpacing: ctx.W * 0.0025,
    }),
  )
  elements.push(
    ...productCard(
      ctx,
      primaryProduct(ctx),
      ctx.m,
      ctx.H * 0.64,
      ctx.W * 0.34,
      ctx.H * 0.18,
      { pad: ctx.W * 0.018 },
    ),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.865, 0.42))
  elements.push(...brandFooter(ctx))
  return elements
}

function beforeafter(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  const first = primaryProduct(ctx)
  const panelH = ctx.H * 0.66
  const gap = ctx.W * 0.012
  const half = ctx.W / 2

  // Before: the original camera photo, kept plain and monochrome.
  elements.push(
    image({
      src: first.src,
      x: 0,
      y: 0,
      width: half - gap / 2,
      height: panelH,
      fit: 'cover',
      filter: 'mono',
    }),
  )

  // After: the same product cut out and restaged on the look's colour.
  elements.push(
    shape({
      x: half + gap / 2,
      y: 0,
      width: half - gap / 2,
      height: panelH,
      fill: ctx.look.gradient[0],
    }),
    shape({
      x: half + gap / 2,
      y: 0,
      width: half - gap / 2,
      height: panelH,
      fill: ctx.accent,
      opacity: 0.14,
    }),
    shape({
      x: half + half * 0.38,
      y: panelH * 0.08,
      width: half * 0.24,
      height: half * 0.24,
      fill: ctx.accent2,
      shape: 'ellipse',
      opacity: 0.18,
    }),
  )
  const shown = displayAsset(first)
  if (shown.cutout) {
    const fit = contain(shown.width, shown.height, half * 0.76, panelH * 0.8)
    elements.push(
      shape({
        x: half + (half - fit.width * 0.72) / 2,
        y: panelH * 0.875,
        width: fit.width * 0.72,
        height: panelH * 0.035,
        fill: '#1b1723',
        shape: 'ellipse',
        opacity: 0.14,
      }),
      image({
        src: shown.src,
        x: half + (half - fit.width) / 2,
        y: panelH * 0.9 - fit.height,
        width: fit.width,
        height: fit.height,
        fit: 'contain',
      }),
    )
  } else {
    elements.push(
      image({
        src: first.src,
        x: half + gap / 2 + ctx.m * 0.4,
        y: panelH * 0.08,
        width: half - gap - ctx.m * 0.8,
        height: panelH * 0.84,
        fit: 'cover',
        radius: ctx.radius,
        filter: ctx.look.filter,
      }),
    )
  }

  const labelW = ctx.W * 0.2
  const labelH = ctx.H * 0.05
  const panelTop = ctx.H * 0.045
  for (const [index, label] of ['BEFORE', 'AFTER'].entries()) {
    const x = index === 0 ? ctx.W * 0.045 : half + ctx.W * 0.045
    elements.push(
      shape({
        x,
        y: panelTop,
        width: labelW,
        height: labelH,
        fill: ctx.look.paper,
        radius: labelH / 2,
        opacity: 0.94,
      }),
      text({
        x,
        y: panelTop + labelH * 0.23,
        width: labelW,
        text: label,
        font: ctx.body,
        size: ctx.W * 0.016,
        weight: 700,
        color: ctx.cardInk,
        align: 'center',
        letterSpacing: ctx.W * 0.002,
      }),
    )
  }

  elements.push(
    text({
      x: ctx.m,
      y: ctx.H * 0.682,
      width: ctx.W - ctx.m * 2,
      text: 'SAME PIECE, RESTAGED',
      font: ctx.body,
      size: ctx.W * 0.015,
      weight: 600,
      color: ctx.accent,
      uppercase: true,
      letterSpacing: ctx.W * 0.003,
      role: 'kicker',
    }),
  )
  elements.push(...headline(ctx, ctx.H * 0.708, 0.055))
  elements.push(...ctaPill(ctx, ctx.H * 0.884))
  elements.push(...brandFooter(ctx))
  return elements
}

function review(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  elements.push(...kicker(ctx, ctx.H * 0.05))
  elements.push(...headline(ctx, ctx.H * 0.085, 0.062, 0.82))
  elements.push(
    shape({
      x: ctx.W * 0.06,
      y: ctx.H * 0.26,
      width: ctx.W * 0.88,
      height: ctx.H * 0.49,
      fill: ctx.look.paper,
      radius: ctx.W * 0.02,
      opacity: 0.97,
    }),
  )
  elements.push(
    text({
      x: ctx.W * 0.09,
      y: ctx.H * 0.27,
      width: ctx.W * 0.3,
      text: '“',
      font: 'playfair',
      size: ctx.W * 0.17,
      weight: 800,
      color: ctx.accent,
      lineHeight: 1,
    }),
    text({
      x: ctx.W * 0.1,
      y: ctx.H * 0.415,
      width: ctx.W * 0.6,
      text: '★★★★★',
      font: ctx.body,
      size: ctx.W * 0.03,
      weight: 600,
      color: ctx.accent,
      letterSpacing: ctx.W * 0.002,
    }),
    text({
      x: ctx.W * 0.1,
      y: ctx.H * 0.465,
      width: ctx.W * 0.5,
      text: `“${trimWords(primaryProductName(ctx), 3)} is exactly what I hoped for — simple, well made, and it works with everything.”`,
      font: ctx.display,
      size: ctx.W * 0.032,
      weight: 500,
      color: ctx.cardInk,
      lineHeight: 1.35,
      role: 'subtitle',
    }),
    text({
      x: ctx.W * 0.1,
      y: ctx.H * 0.655,
      width: ctx.W * 0.42,
      text: '— VERIFIED BUYER',
      font: ctx.body,
      size: ctx.W * 0.015,
      weight: 600,
      color: ctx.cardInk,
      letterSpacing: ctx.W * 0.0025,
      opacity: 0.66,
    }),
  )
  const badge = {
    x: ctx.W * 0.655,
    y: ctx.H * 0.575,
    w: ctx.W * 0.225,
    h: ctx.H * 0.155,
  }
  elements.push(
    shape({
      x: badge.x,
      y: badge.y,
      width: badge.w,
      height: badge.h,
      fill: ctx.look.paper,
      radius: ctx.W * 0.014,
      opacity: 0.98,
      stroke: ctx.accent,
      strokeWidth: Math.max(1, ctx.W * 0.0018),
    }),
  )
  const shown = displayAsset(primaryProduct(ctx))
  const fit = contain(shown.width, shown.height, badge.w * 0.82, badge.h * 0.82)
  elements.push(
    image({
      src: shown.src,
      x: badge.x + (badge.w - fit.width) / 2,
      y: badge.y + (badge.h - fit.height) / 2,
      width: fit.width,
      height: fit.height,
      fit: 'contain',
    }),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.855))
  elements.push(...brandFooter(ctx))
  return elements
}

function bundle(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  elements.push(...kicker(ctx, ctx.H * 0.05, 'THE BUNDLE'))
  elements.push(...headline(ctx, ctx.H * 0.085, 0.062, 0.78))
  const count = Math.min(4, ctx.products.length)
  const cols = count === 1 ? 1 : 2
  const gap = ctx.W * 0.035
  const cardW = count === 1 ? ctx.W * 0.62 : (ctx.W - ctx.m * 2 - gap) / 2
  const cardH = count <= 2 ? ctx.H * 0.3 : ctx.H * 0.22
  const startY = ctx.H * 0.3
  for (let index = 0; index < count; index += 1) {
    const row = Math.floor(index / cols)
    const col = index % cols
    const rowCount = Math.min(count - row * cols, cols)
    const rowWidth = rowCount * cardW + (rowCount - 1) * gap
    const offset = (ctx.W - rowWidth) / 2
    elements.push(
      ...productCard(
        ctx,
        ctx.products[index],
        offset + col * (cardW + gap),
        startY + row * (cardH + gap * 0.7),
        cardW,
        cardH,
      ),
    )
  }
  elements.push(
    shape({
      x: ctx.W - ctx.m - ctx.W * 0.26,
      y: ctx.H * 0.785,
      width: ctx.W * 0.26,
      height: ctx.H * 0.045,
      fill: ctx.accent2,
      radius: ctx.H * 0.0225,
      opacity: 0.9,
    }),
    text({
      x: ctx.W - ctx.m - ctx.W * 0.26,
      y: ctx.H * 0.785 + ctx.H * 0.012,
      width: ctx.W * 0.26,
      text: `${count} PIECES`,
      font: ctx.body,
      size: ctx.W * 0.014,
      weight: 700,
      color: contrastOn(ctx.accent2),
      align: 'center',
      letterSpacing: ctx.W * 0.002,
    }),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.855))
  elements.push(...brandFooter(ctx))
  return elements
}

function promo(ctx: Ctx): PinElement[] {
  const elements: PinElement[] = []
  const badge = ctx.W * 0.34
  elements.push(
    shape({
      x: ctx.W * 0.63,
      y: ctx.H * 0.065,
      width: badge,
      height: badge,
      fill: ctx.accent,
      shape: 'ellipse',
    }),
    text({
      x: ctx.W * 0.63,
      y: ctx.H * 0.065 + badge * 0.42,
      width: badge,
      text: 'NEW IN',
      font: ctx.body,
      size: ctx.W * 0.034,
      weight: 800,
      color: contrastOn(ctx.accent),
      align: 'center',
      letterSpacing: ctx.W * 0.002,
      uppercase: true,
    }),
  )
  elements.push(...headline(ctx, ctx.H * 0.11, 0.075, 0.54))
  const box = {
    x: ctx.W * 0.04,
    y: ctx.H * 0.35,
    w: ctx.W * 0.62,
    h: ctx.H * 0.34,
  }
  elements.push(...productCard(ctx, primaryProduct(ctx), box.x, box.y, box.w, box.h))
  elements.push(
    text({
      x: ctx.m,
      y: ctx.H * 0.71,
      width: ctx.W * 0.8,
      text: ctx.copy.subtitle,
      font: ctx.body,
      size: ctx.W * 0.024,
      weight: 400,
      color: ctx.ink,
      lineHeight: 1.4,
      role: 'subtitle',
      shadow: ctx.bgIsImage,
    }),
  )
  elements.push(...ctaPill(ctx, ctx.H * 0.855))
  elements.push(...brandFooter(ctx))
  return elements
}

const LAYOUTS: Record<ProductTemplateId, (ctx: Ctx) => PinElement[]> = {
  hero,
  duo,
  trio,
  model: modelLayout,
  beforeafter,
  review,
  bundle,
  promo,
}

export interface ComposeProductInput {
  template: ProductTemplateId
  copy: PinCopy
  ratio: ProductRatio
  look: ProductLook
  backgroundSrc: string | null
  products: ProductAsset[]
  model: ProductAsset | null
  brand: BrandKit
}

export function composeProductDoc(input: ComposeProductInput): Doc {
  const { template, copy, ratio, look, backgroundSrc, products, model, brand } = input
  const W = ratio.width
  const H = ratio.height
  const bgIsImage = Boolean(backgroundSrc)
  const accent = brand.enabled && brand.accent ? brand.accent : look.accent
  const display = brand.enabled && brand.displayFont ? brand.displayFont : look.displayFont
  const body = brand.enabled && brand.bodyFont ? brand.bodyFont : look.bodyFont
  const background: Background = backgroundSrc
    ? {
        kind: 'image',
        src: backgroundSrc,
        overlay: look.overlay,
        overlayOpacity: look.overlayOpacity,
      }
    : { kind: 'gradient', from: look.gradient[0], to: look.gradient[1], angle: 135 }

  const ctx: Ctx = {
    W,
    H,
    m: W * 0.07,
    radius: W * 0.018,
    look,
    brand,
    copy,
    products,
    model,
    bgIsImage,
    bgSrc: backgroundSrc,
    ink: bgIsImage ? look.imageInk : look.ink,
    cardInk: look.ink,
    accent,
    accent2: look.accent2,
    display,
    body,
    template,
  }

  const templateMeta = PRODUCT_TEMPLATES.find((item) => item.id === template)
  return {
    id: uid('doc'),
    name: `${cleanProductName(products[0]?.name ?? 'Product')} · ${templateMeta?.label ?? 'Product pin'}`,
    width: W,
    height: H,
    background,
    elements: LAYOUTS[template](ctx),
    caption: copy,
    updatedAt: Date.now(),
  }
}
