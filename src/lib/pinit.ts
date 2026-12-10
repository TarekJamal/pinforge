import type { Doc, PinCopy } from '../types'
import { exportPin } from './export'
import { openPinBuilder, pinCaption } from './pinterest'
import { copyText, downloadDataUrl, slugify } from './utils'

export interface PinItResult {
  /** Name of the downloaded PNG. */
  filename: string
  /** Pinterest pin-builder URL with the caption prefilled. */
  url: string
  /** True when the browser blocked the new tab. */
  blocked: boolean
  /** True when the caption reached the clipboard. */
  copied: boolean
}

/**
 * Download → copy caption → open Pinterest.
 *
 * Rendering happens first, while the app still has focus: background tabs pause
 * animations and throttles timers, so exporting after opening Pinterest can hang.
 * The tab still opens within the browser's user-activation window (~5s); if it is
 * blocked, `blocked` is true and the caller can offer a manual link.
 */
export async function pinItToPinterest(
  node: HTMLElement,
  doc: Doc,
  copy: PinCopy | null | undefined,
): Promise<PinItResult> {
  const filename = `${slugify(doc.name)}-${doc.width}x${doc.height}.png`
  const dataUrl = await exportPin(node, {
    format: 'png',
    scale: 2,
    width: doc.width,
    height: doc.height,
  })
  downloadDataUrl(dataUrl, filename)

  const caption = pinCaption(copy)
  const copied = caption ? await copyText(caption) : false

  const { url, tab } = openPinBuilder(copy)
  return { filename, url, blocked: !tab, copied }
}
