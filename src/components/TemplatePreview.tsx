import { useLayoutEffect, useRef, useState } from 'react'
import type { Template } from '../data/templates'
import { BackgroundView } from './BackgroundView'
import { ElementView } from './ElementView'

export function TemplatePreview({ template }: { template: Template }) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const update = () => setWidth(node.clientWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  if (template.category === 'Blank') {
    return (
      <div
        ref={ref}
        className="thumb-frame grid place-items-center"
        style={{ aspectRatio: '2 / 3', background: '#fffaf3' }}
      >
        <div className="flex flex-col items-center gap-2 text-muted">
          <span className="grid h-9 w-9 place-items-center rounded-full border border-dashed border-line-strong text-lg">
            +
          </span>
          <span className="text-[10px] font-semibold">Blank</span>
        </div>
      </div>
    )
  }

  return (
    <div ref={ref} className="thumb-frame" style={{ aspectRatio: '2 / 3' }}>
      {width > 0 && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 1000,
            height: 1500,
            transform: `scale(${width / 1000})`,
            transformOrigin: 'top left',
          }}
        >
          <BackgroundView background={template.background} />
          {template.elements.map((el) => (
            <ElementView key={el.id} el={el} interactive={false} />
          ))}
        </div>
      )}
    </div>
  )
}
