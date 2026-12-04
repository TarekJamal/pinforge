import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { TextElement } from '../types'
import { textStyle } from './BackgroundView'
import { clamp } from '../lib/utils'

interface InlineEditorProps {
  el: TextElement
  zoom: number
  initialHeight: number
  onCommit: (text: string) => void
  onCancel: () => void
}

export function InlineEditor({ el, zoom, initialHeight, onCommit, onCancel }: InlineEditorProps) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(el.text)
  const cancelled = useRef(false)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    node.focus({ preventScroll: true })
    node.setSelectionRange(node.value.length, node.value.length)
    node.style.height = '0px'
    node.style.height = `${Math.max(initialHeight, node.scrollHeight)}px`
  }, [initialHeight])

  const resize = () => {
    const node = ref.current
    if (!node) return
    node.style.height = '0px'
    node.style.height = `${node.scrollHeight}px`
  }

  const style = textStyle(el)
  return (
    <textarea
      ref={ref}
      className="inline-editor"
      value={text}
      spellCheck={false}
      style={{
        ...style,
        left: el.x,
        top: el.y,
        width: el.width,
        height: initialHeight,
        color: el.color,
        opacity: el.opacity,
        transform: `rotate(${el.rotation}deg)`,
        boxShadow: `0 0 0 ${Math.max(1, 2 / zoom)}px rgba(232,54,93,.5)`,
        borderRadius: 2,
      }}
      onChange={(e) => {
        setText(e.target.value)
        resize()
      }}
      onBlur={() => {
        if (cancelled.current) return
        onCommit(text)
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.key === 'Escape') {
          e.preventDefault()
          cancelled.current = true
          onCancel()
        }
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
          e.preventDefault()
          ;(e.target as HTMLTextAreaElement).blur()
        }
      }}
    />
  )
}
