export interface ProcessedImage {
  src: string
  width: number
  height: number
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Could not load that image.'))
    img.src = src
  })
}

/**
 * Pollinations' free tier allows roughly one image every 45 seconds and answers
 * 402 with a Retry-After header once that slot is used. Turn that into copy a
 * person can act on instead of "Image service returned 402".
 */
async function imageServiceError(res: Response): Promise<string> {
  // Pollinations answers 402/429 when the shared free slot is used and has
  // also started returning 403 for anonymous rate limits.
  if (res.status === 402 || res.status === 403 || res.status === 429) {
    const header = res.headers.get('Retry-After')
    const seconds = header ? Math.round(Number(header)) : 0
    if (Number.isFinite(seconds) && seconds > 0) {
      return `The free image service is cooling down. Try again in about ${seconds}s.`
    }
    return 'The free image service is cooling down. Wait about a minute, then try again.'
  }
  return `Image service returned ${res.status}. Try again in a moment.`
}

async function fetchImageBlob(url: string, signal?: AbortSignal): Promise<Blob> {
  const res = await fetch(url, { mode: 'cors', signal })
  if (!res.ok) throw new Error(await imageServiceError(res))
  const blob = await res.blob()
  if (!blob.type.startsWith('image/')) {
    throw new Error('The image service returned an unexpected file.')
  }
  return blob
}

export async function normalizeImage(src: string, maxDim = 1600, quality = 0.9): Promise<ProcessedImage> {
  const img = await loadImage(src)
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Your browser could not process that image.')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, width, height)
  let dataUrl = canvas.toDataURL('image/webp', quality)
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality)
  }
  return { src: dataUrl, width, height }
}

export async function fileToImage(file: File, maxDim = 1600): Promise<ProcessedImage> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG, WEBP or GIF).')
  }
  if (file.size > 25 * 1024 * 1024) {
    throw new Error('That image is over 25 MB. Try a smaller file.')
  }
  const objectUrl = URL.createObjectURL(file)
  try {
    return await normalizeImage(objectUrl, maxDim)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export async function urlToImage(url: string, maxDim = 1600, signal?: AbortSignal): Promise<ProcessedImage> {
  const blob = await fetchImageBlob(url, signal)
  const objectUrl = URL.createObjectURL(blob)
  try {
    return await normalizeImage(objectUrl, maxDim)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

/**
 * AI image services on their free tier bake a wordmark into the bottom-right
 * corner. Trim that strip so generated backgrounds stay clean on export.
 */
export async function urlToBackground(
  url: string,
  maxDim = 1600,
  signal?: AbortSignal,
): Promise<ProcessedImage> {
  const blob = await fetchImageBlob(url, signal)
  const objectUrl = URL.createObjectURL(blob)
  try {
    const img = await loadImage(objectUrl)
    const visibleHeight = Math.max(1, Math.round(img.naturalHeight * 0.94))
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, visibleHeight))
    const width = Math.max(1, Math.round(img.naturalWidth * scale))
    const height = Math.max(1, Math.round(visibleHeight * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Your browser could not process that image.')
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(img, 0, 0, img.naturalWidth, visibleHeight, 0, 0, width, height)
    let dataUrl = canvas.toDataURL('image/webp', 0.92)
    if (!dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.92)
    }
    return { src: dataUrl, width, height }
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export function fitContain(srcW: number, srcH: number, boxW: number, boxH: number) {
  const scale = Math.min(boxW / srcW, boxH / srcH)
  return { width: Math.round(srcW * scale), height: Math.round(srcH * scale) }
}
