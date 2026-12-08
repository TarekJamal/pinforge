import type { ProcessedImage } from './image'

export interface CutoutResult extends ProcessedImage {
  /** Share of pixels that became transparent, 0–1. */
  removed: number
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not read that image.'))
    img.src = src
  })
}

function colorDistance(r: number, g: number, b: number, bg: [number, number, number]) {
  const dr = r - bg[0]
  const dg = g - bg[1]
  const db = b - bg[2]
  return Math.sqrt(dr * dr + dg * dg + db * db)
}

/** Pick the most common quantised colour along the image border. */
function borderColor(data: Uint8ClampedArray, width: number, height: number): [number, number, number] {
  const buckets = new Map<string, { count: number; r: number; g: number; b: number }>()
  const add = (x: number, y: number) => {
    const i = (y * width + x) * 4
    if (data[i + 3] < 20) return
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]
    const key = `${r >> 4}-${g >> 4}-${b >> 4}`
    const entry = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0 }
    entry.count += 1
    entry.r += r
    entry.g += g
    entry.b += b
    buckets.set(key, entry)
  }
  const step = Math.max(1, Math.round(Math.min(width, height) / 160))
  for (let x = 0; x < width; x += step) {
    add(x, 0)
    add(x, height - 1)
  }
  for (let y = 0; y < height; y += step) {
    add(0, y)
    add(width - 1, y)
  }
  let best: { count: number; r: number; g: number; b: number } | null = null
  for (const value of buckets.values()) {
    if (!best || value.count > best.count) best = value
  }
  if (!best) return [255, 255, 255]
  return [
    Math.round(best.r / best.count),
    Math.round(best.g / best.count),
    Math.round(best.b / best.count),
  ]
}

/**
 * Remove a flat background (usually white) from a product or model photo.
 * Works entirely in the browser: no upload, no API key, no per-image cost.
 * Photos with busy backgrounds will only lose colours close to the border
 * colour, so the UI lets people fall back to the original photo.
 */
export async function removeFlatBackground(src: string, tolerance = 28): Promise<CutoutResult> {
  const img = await loadImage(src)
  const maxDim = 1400
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Your browser could not remove that background.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)

  const image = ctx.getImageData(0, 0, width, height)
  const data = image.data
  const originalAlpha = new Uint8ClampedArray(width * height)
  for (let i = 0; i < data.length; i += 4) originalAlpha[i / 4] = data[i + 3]

  const bg = borderColor(data, width, height)
  const feather = Math.max(10, tolerance * 0.8)
  let removed = 0

  for (let i = 0; i < data.length; i += 4) {
    const dist = colorDistance(data[i], data[i + 1], data[i + 2], bg)
    const a = originalAlpha[i / 4] / 255
    if (dist <= tolerance) {
      data[i + 3] = 0
      if (a > 0.1) removed += 1
      continue
    }
    if (dist < tolerance + feather) {
      const edge = (dist - tolerance) / feather
      data[i + 3] = Math.round(originalAlpha[i / 4] * edge)
      if (a > 0.1) removed += edge
    }
  }

  ctx.putImageData(image, 0, 0)

  // Tighten the transparent border so the product fills its frame nicely.
  let left = width
  let top = height
  let right = -1
  let bottom = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < left) left = x
        if (x > right) right = x
        if (y < top) top = y
        if (y > bottom) bottom = y
      }
    }
  }

  const pad = Math.round(Math.min(width, height) * 0.01)
  left = Math.max(0, left - pad)
  top = Math.max(0, top - pad)
  right = Math.min(width - 1, right + pad)
  bottom = Math.min(height - 1, bottom + pad)

  const total = width * height
  const removedShare = Math.min(1, Math.max(0, removed / total))

  if (right <= left || bottom <= top) {
    return { src, width, height, removed: 0 }
  }

  const outW = right - left + 1
  const outH = bottom - top + 1
  const out = document.createElement('canvas')
  out.width = outW
  out.height = outH
  const outCtx = out.getContext('2d')
  if (!outCtx) return { src, width, height, removed: 0 }
  outCtx.imageSmoothingQuality = 'high'
  outCtx.drawImage(canvas, left, top, outW, outH, 0, 0, outW, outH)

  let dataUrl = out.toDataURL('image/webp', 0.92)
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = out.toDataURL('image/png')
  }
  return { src: dataUrl, width: outW, height: outH, removed: removedShare }
}
