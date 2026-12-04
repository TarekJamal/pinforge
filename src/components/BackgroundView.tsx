import type { CSSProperties } from 'react'
import type { Background } from '../types'
import { backgroundLayers } from '../lib/background'

export function BackgroundView({ background }: { background: Background }) {
  const layers = backgroundLayers(background)
  return (
    <>
      <div
        className="pin-bg"
        style={{
          backgroundColor: layers.backgroundColor,
          backgroundImage: layers.backgroundImage,
          backgroundSize: layers.backgroundSize,
          backgroundPosition: layers.backgroundPosition,
          backgroundRepeat: layers.backgroundRepeat,
        }}
      />
      {layers.overlay && layers.overlayOpacity > 0 && (
        <div
          className="pin-bg"
          style={{ backgroundColor: layers.overlay, opacity: layers.overlayOpacity }}
        />
      )}
    </>
  )
}

const FILTERS: Record<string, string> = {
  none: 'none',
  warm: 'sepia(0.18) saturate(1.12) contrast(1.02)',
  fade: 'saturate(0.78) contrast(0.92) brightness(1.05)',
  mono: 'grayscale(1) contrast(1.06)',
  vivid: 'saturate(1.38) contrast(1.06)',
  cool: 'hue-rotate(-8deg) saturate(1.08) brightness(1.02)',
}

export function imageFilter(filter: string): string {
  return FILTERS[filter] ?? 'none'
}

export function textStyle(el: {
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
  shadow?: boolean
}): CSSProperties {
  return {
    fontFamily: el.fontFamily,
    fontSize: `${el.fontSize}px`,
    fontWeight: el.fontWeight,
    fontStyle: el.italic ? 'italic' : 'normal',
    lineHeight: el.lineHeight,
    letterSpacing: `${el.letterSpacing}px`,
    color: el.color,
    textAlign: el.align,
    textTransform: el.uppercase ? 'uppercase' : 'none',
    textDecoration: el.underline ? 'underline' : 'none',
    textDecorationThickness: '0.055em',
    textUnderlineOffset: '0.14em',
    textShadow: el.shadow
      ? '0 6px 22px rgba(15, 10, 20, 0.4), 0 1px 3px rgba(15, 10, 20, 0.2)'
      : 'none',
  }
}

export function HighlightedText({
  text,
  highlight,
}: {
  text: string
  highlight?: string | null
}) {
  if (!highlight) return <>{text}</>
  return (
    <span
      style={{
        background: highlight,
        padding: '0.02em 0.16em',
        boxDecorationBreak: 'clone',
        WebkitBoxDecorationBreak: 'clone',
        borderRadius: '0.12em',
      }}
    >
      {text}
    </span>
  )
}
