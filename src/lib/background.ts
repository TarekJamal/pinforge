import type { Background, PatternKind } from '../types'
import { svgDataUrl } from './utils'

function svgWrap(inner: string, size: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${inner}</svg>`
}

export function patternSvg(kind: PatternKind, fg: string, size = 40): string {
  const s = size
  switch (kind) {
    case 'dots':
      return svgWrap(`<circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.08}" fill="${fg}"/>`, s)
    case 'grid':
      return svgWrap(
        `<path d="M ${s} 0 L 0 0 0 ${s}" fill="none" stroke="${fg}" stroke-width="${Math.max(1, s * 0.03)}"/>`,
        s,
      )
    case 'arches':
      return svgWrap(
        `<path d="M 0 ${s} A ${s / 2} ${s / 2} 0 0 1 ${s} ${s}" fill="none" stroke="${fg}" stroke-width="${Math.max(1.5, s * 0.045)}"/><path d="M ${s * 0.22} ${s} A ${s * 0.28} ${s * 0.28} 0 0 1 ${s * 0.78} ${s}" fill="none" stroke="${fg}" stroke-width="${Math.max(1.5, s * 0.045)}"/>`,
        s,
      )
    case 'checks':
      return svgWrap(
        `<rect x="0" y="0" width="${s / 2}" height="${s / 2}" fill="${fg}"/><rect x="${s / 2}" y="${s / 2}" width="${s / 2}" height="${s / 2}" fill="${fg}"/>`,
        s,
      )
    case 'waves':
      return svgWrap(
        `<path d="M 0 ${s * 0.5} Q ${s * 0.25} ${s * 0.2} ${s * 0.5} ${s * 0.5} T ${s} ${s * 0.5}" fill="none" stroke="${fg}" stroke-width="${Math.max(1.5, s * 0.05)}" stroke-linecap="round"/>`,
        s,
      )
    case 'stripes':
      return svgWrap(
        `<path d="M -${s} ${s} L ${s} -${s} M 0 ${s * 2} L ${s * 2} 0" stroke="${fg}" stroke-width="${s * 0.12}" fill="none"/>`,
        s,
      )
    case 'terrazzo':
      return svgWrap(
        `<path d="M ${s * 0.18} ${s * 0.3} l ${s * 0.12} ${s * 0.02} l ${s * 0.02} ${s * 0.1} z" fill="${fg}" opacity=".85"/>
         <path d="M ${s * 0.7} ${s * 0.2} l ${s * 0.09} ${s * 0.09} l -${s * 0.06} ${s * 0.06} z" fill="${fg}" opacity=".55"/>
         <circle cx="${s * 0.55}" cy="${s * 0.62}" r="${s * 0.05}" fill="${fg}" opacity=".75"/>
         <path d="M ${s * 0.25} ${s * 0.78} l ${s * 0.11} ${s * 0.04} l -${s * 0.02} ${s * 0.08} z" fill="${fg}" opacity=".6"/>
         <circle cx="${s * 0.86}" cy="${s * 0.74}" r="${s * 0.035}" fill="${fg}" opacity=".8"/>`,
        s,
      )
  }
}

export interface BackgroundLayers {
  backgroundColor: string
  backgroundImage: string
  backgroundSize: string
  backgroundPosition: string
  backgroundRepeat: string
  overlay: string | null
  overlayOpacity: number
}

export function backgroundLayers(bg: Background): BackgroundLayers {
  switch (bg.kind) {
    case 'color':
      return {
        backgroundColor: bg.color,
        backgroundImage: 'none',
        backgroundSize: 'auto',
        backgroundPosition: 'center',
        backgroundRepeat: 'repeat',
        overlay: null,
        overlayOpacity: 0,
      }
    case 'gradient':
      return {
        backgroundColor: bg.from,
        backgroundImage: `linear-gradient(${bg.angle}deg, ${bg.from} 0%, ${bg.to} 100%)`,
        backgroundSize: 'auto',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overlay: null,
        overlayOpacity: 0,
      }
    case 'pattern':
      return {
        backgroundColor: bg.bg,
        backgroundImage: `url("${patternSvg(bg.pattern, bg.fg, 40)}")`,
        backgroundSize: `${bg.scale}px ${bg.scale}px`,
        backgroundPosition: 'center',
        backgroundRepeat: 'repeat',
        overlay: null,
        overlayOpacity: 0,
      }
    case 'image':
      return {
        backgroundColor: '#e8e1d6',
        backgroundImage: `url("${bg.src}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        overlay: bg.overlay,
        overlayOpacity: bg.overlayOpacity,
      }
  }
}
