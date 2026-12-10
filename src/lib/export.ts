import { getFontEmbedCSS, toJpeg, toPng } from 'html-to-image'
import type { PinCopy } from '../types'

let cachedFontCss: string | null = null

export interface ExportOptions {
  format: 'png' | 'jpeg'
  scale: 1 | 2
  width: number
  height: number
}

export async function exportPin(node: HTMLElement, options: ExportOptions): Promise<string> {
  await document.fonts?.ready
  await new Promise<void>((resolve) => {
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      resolve()
    }
    requestAnimationFrame(finish)
    // Background tabs pause requestAnimationFrame — e.g. right after the Pinterest
    // tab opens during "Pin it". Never let the export hang waiting for that frame.
    setTimeout(finish, 150)
  })

  if (cachedFontCss === null) {
    try {
      cachedFontCss = await getFontEmbedCSS(node)
    } catch {
      cachedFontCss = ''
    }
  }

  const common = {
    width: options.width,
    height: options.height,
    pixelRatio: options.scale,
    cacheBust: false,
    style: {
      transform: 'none',
      transformOrigin: 'top left',
      width: `${options.width}px`,
      height: `${options.height}px`,
    },
    ...(cachedFontCss ? { fontEmbedCSS: cachedFontCss } : {}),
  }

  if (options.format === 'jpeg') {
    return toJpeg(node, { ...common, quality: 0.94, backgroundColor: '#ffffff' })
  }
  return toPng(node, common)
}

export function captionText(copy: PinCopy): string {
  const tags = copy.hashtags.join(' ')
  return [copy.description.trim(), tags].filter(Boolean).join('\n\n')
}
