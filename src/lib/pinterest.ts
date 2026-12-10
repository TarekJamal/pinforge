import type { PinCopy } from '../types'

export const PIN_BUILDER_URL = 'https://www.pinterest.com/pin-builder/'

/** Description + hashtags, formatted the way Pinterest expects them. */
export function pinCaption(copy: PinCopy | null | undefined): string {
  if (!copy) return ''
  const description = copy.description?.trim() ?? ''
  const tags = copy.hashtags?.join(' ').trim() ?? ''
  return [description, tags].filter(Boolean).join('\n\n')
}

export interface PinItTarget {
  url: string
  /** null when the browser blocked the pop-up. */
  tab: Window | null
}

/**
 * Build the Pinterest pin-builder URL with the caption prefilled.
 * `link` is optional — it becomes the pin's destination URL.
 */
export function pinItUrl(copy: PinCopy | null | undefined, link?: string): string {
  const url = new URL(PIN_BUILDER_URL)
  const caption = pinCaption(copy)
  if (caption) url.searchParams.set('description', caption)
  const title = copy?.title?.trim()
  if (title) url.searchParams.set('title', title)
  const destination = link?.trim()
  if (destination) url.searchParams.set('url', destination)
  return url.toString()
}

/**
 * Open Pinterest's pin builder in a new tab. Call this synchronously from a
 * click handler so the browser does not block the pop-up; the rendered PNG
 * download can happen after.
 */
export function openPinBuilder(copy: PinCopy | null | undefined, link?: string): PinItTarget {
  const url = pinItUrl(copy, link)
  const tab = window.open(url, '_blank')
  if (tab) {
    try {
      tab.opener = null
    } catch {
      // Cross-origin windows can refuse this; nothing else to do.
    }
  }
  return { url, tab }
}
