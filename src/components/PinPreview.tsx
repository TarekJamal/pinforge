import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Background, PinElement } from '../types'
import { BackgroundView } from './BackgroundView'
import { ElementView } from './ElementView'
import { cn } from '../lib/utils'

export function PinPreview({
  background,
  elements,
  width,
  height,
  className,
  exportId,
}: {
  background: Background
  elements: PinElement[]
  width: number
  height: number
  className?: string
  exportId?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    const update = () => setContainerWidth(node.clientWidth)
    update()
    const ro = new ResizeObserver(update)
    ro.observe(node)
    return () => ro.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn('relative w-full overflow-hidden bg-white', className)}
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      {containerWidth > 0 && (
        <div
          id={exportId}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width,
            height,
            transform: `scale(${containerWidth / width})`,
            transformOrigin: 'top left',
          }}
        >
          <BackgroundView background={background} />
          {elements.map((el) => (
            <ElementView key={el.id} el={el} interactive={false} />
          ))}
        </div>
      )}
    </div>
  )
}
