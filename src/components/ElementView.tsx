import type { CSSProperties, PointerEvent as ReactPointerEvent, MouseEvent as ReactMouseEvent } from 'react'
import type { ImageElement, PinElement, ShapeElement, TextElement } from '../types'
import { cn } from '../lib/utils'
import { HighlightedText, imageFilter, textStyle } from './BackgroundView'

const STAR_CLIP =
  'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)'

function ShapeView({ el }: { el: ShapeElement }) {
  const style: CSSProperties = {
    width: '100%',
    height: '100%',
    backgroundColor: el.fill,
    borderRadius: el.shape === 'ellipse' ? '50%' : el.shape === 'rect' ? el.radius : 0,
    border:
      el.stroke && el.strokeWidth
        ? `${el.strokeWidth}px solid ${el.stroke}`
        : undefined,
    boxSizing: 'border-box',
    clipPath: el.shape === 'star' ? STAR_CLIP : undefined,
  }
  return <div style={style} />
}

function ImageView({ el }: { el: ImageElement }) {
  return (
    <div
      role="img"
      aria-label="Uploaded pin image"
      style={{
        width: '100%',
        height: '100%',
        borderRadius: el.radius,
        overflow: 'hidden',
        backgroundImage: `url("${el.src}")`,
        backgroundSize: el.fit,
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        filter: imageFilter(el.filter),
        backgroundColor: el.fit === 'contain' ? 'transparent' : '#efe9e0',
      }}
    />
  )
}

export function TextView({ el }: { el: TextElement }) {
  return (
    <div className="pin-text" style={textStyle(el)}>
      <HighlightedText text={el.text || ' '} highlight={el.highlight} />
    </div>
  )
}

export interface ElementViewProps {
  el: PinElement
  selected?: boolean
  hidden?: boolean
  interactive?: boolean
  onPointerDown?: (e: ReactPointerEvent<HTMLDivElement>) => void
  onDoubleClick?: (e: ReactMouseEvent<HTMLDivElement>) => void
  elementRef?: (node: HTMLDivElement | null) => void
}

export function ElementView({
  el,
  selected,
  hidden,
  interactive = true,
  onPointerDown,
  onDoubleClick,
  elementRef,
}: ElementViewProps) {
  const wrapper: CSSProperties = {
    left: el.x,
    top: el.y,
    width: el.width,
    transform: `rotate(${el.rotation}deg)`,
    opacity: el.opacity,
    height: el.type === 'text' ? undefined : el.height,
    visibility: hidden ? 'hidden' : undefined,
    pointerEvents: interactive ? 'auto' : 'none',
  }
  return (
    <div
      ref={elementRef}
      className={cn('pin-el', el.locked && 'is-locked', selected && 'is-selected')}
      style={wrapper}
      onPointerDown={interactive ? onPointerDown : undefined}
      onDoubleClick={interactive ? onDoubleClick : undefined}
      data-element-id={el.id}
    >
      {el.type === 'text' && <TextView el={el} />}
      {el.type === 'shape' && <ShapeView el={el} />}
      {el.type === 'image' && <ImageView el={el} />}
    </div>
  )
}
