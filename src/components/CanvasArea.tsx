import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Grid3X3, Maximize2, Minus, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import type { PinElement } from '../types'
import { useEditor } from '../store/editor'
import { BackgroundView } from './BackgroundView'
import { ElementView } from './ElementView'
import { InlineEditor } from './InlineEditor'
import { clamp, cn, rotatePoint } from '../lib/utils'

type Dir = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'
const HANDLE_DIRS: Dir[] = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']
const DIR: Record<Dir, { sx: number; sy: number }> = {
  nw: { sx: -1, sy: -1 },
  n: { sx: 0, sy: -1 },
  ne: { sx: 1, sy: -1 },
  e: { sx: 1, sy: 0 },
  se: { sx: 1, sy: 1 },
  s: { sx: 0, sy: 1 },
  sw: { sx: -1, sy: 1 },
  w: { sx: -1, sy: 0 },
}
const HANDLE_POS: Record<Dir, CSSProperties> = {
  nw: { left: 0, top: 0, cursor: 'nwse-resize' },
  n: { left: '50%', top: 0, cursor: 'ns-resize' },
  ne: { left: '100%', top: 0, cursor: 'nesw-resize' },
  e: { left: '100%', top: '50%', cursor: 'ew-resize' },
  se: { left: '100%', top: '100%', cursor: 'nwse-resize' },
  s: { left: '50%', top: '100%', cursor: 'ns-resize' },
  sw: { left: 0, top: '100%', cursor: 'nesw-resize' },
  w: { left: 0, top: '50%', cursor: 'ew-resize' },
}

interface Size {
  w: number
  h: number
}

interface SnapResult {
  x: number
  y: number
  v: number[]
  h: number[]
}

function snapPosition(
  box: { x: number; y: number; w: number; h: number },
  excludeId: string,
  doc: { width: number; height: number; elements: PinElement[] },
  sizes: Map<string, Size>,
  threshold: number,
): SnapResult {
  const vTargets = [0, doc.width / 2, doc.width]
  const hTargets = [0, doc.height / 2, doc.height]
  for (const other of doc.elements) {
    if (other.id === excludeId) continue
    if (Math.abs(other.rotation % 360) > 0.01) continue
    const size = sizes.get(other.id)
    const w = size?.w ?? other.width
    const h = size?.h ?? ('height' in other ? other.height : 0)
    vTargets.push(other.x, other.x + w / 2, other.x + w)
    if (h > 0) hTargets.push(other.y, other.y + h / 2, other.y + h)
  }

  let bestV = { delta: Infinity, line: 0 }
  for (const edge of [box.x, box.x + box.w / 2, box.x + box.w]) {
    for (const target of vTargets) {
      const delta = target - edge
      if (Math.abs(delta) <= threshold && Math.abs(delta) < Math.abs(bestV.delta)) {
        bestV = { delta, line: target }
      }
    }
  }
  let bestH = { delta: Infinity, line: 0 }
  for (const edge of [box.y, box.y + box.h / 2, box.y + box.h]) {
    for (const target of hTargets) {
      const delta = target - edge
      if (Math.abs(delta) <= threshold && Math.abs(delta) < Math.abs(bestH.delta)) {
        bestH = { delta, line: target }
      }
    }
  }

  const useV = bestV.delta !== Infinity
  const useH = bestH.delta !== Infinity
  return {
    x: box.x + (useV ? bestV.delta : 0),
    y: box.y + (useH ? bestH.delta : 0),
    v: useV ? [bestV.line] : [],
    h: useH ? [bestH.line] : [],
  }
}

export function CanvasArea() {
  const doc = useEditor((s) => s.doc)
  const selectedId = useEditor((s) => s.selectedId)
  const editingId = useEditor((s) => s.editingId)
  const zoom = useEditor((s) => s.zoom)
  const zoomMode = useEditor((s) => s.zoomMode)
  const showSafe = useEditor((s) => s.showSafe)
  const showGrid = useEditor((s) => s.showGrid)
  const bgLoading = useEditor((s) => s.bgLoading)
  const bgLoadingNote = useEditor((s) => s.bgLoadingNote)

  const workspaceRef = useRef<HTMLDivElement>(null)
  const shellRef = useRef<HTMLDivElement>(null)
  const refs = useRef(new Map<string, HTMLDivElement>())
  const cleanupRef = useRef<(() => void) | null>(null)
  const [fit, setFit] = useState(0.55)
  const [selectedBox, setSelectedBox] = useState<Size | null>(null)
  const [guides, setGuides] = useState<{ v: number[]; h: number[] }>({ v: [], h: [] })

  const z = zoomMode === 'fit' ? fit : zoom
  const selected = doc.elements.find((el) => el.id === selectedId) ?? null

  const computeFit = useCallback(() => {
    const node = workspaceRef.current
    if (!node) return
    const narrow = node.clientWidth < 760
    const availableW = node.clientWidth - (narrow ? 28 : 130)
    const availableH = node.clientHeight - (narrow ? 160 : 140)
    const next = Math.min(availableW / doc.width, availableH / doc.height, 1)
    setFit(Math.max(0.08, next))
  }, [doc.width, doc.height])

  useLayoutEffect(() => {
    computeFit()
    const node = workspaceRef.current
    if (!node) return
    const ro = new ResizeObserver(computeFit)
    ro.observe(node)
    window.addEventListener('resize', computeFit)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', computeFit)
    }
  }, [computeFit])

  useLayoutEffect(() => {
    if (!selected) {
      setSelectedBox(null)
      return
    }
    const node = refs.current.get(selected.id)
    if (!node) {
      setSelectedBox(null)
      return
    }
    const update = () => {
      const rect = node.getBoundingClientRect()
      void rect
      setSelectedBox({ w: node.offsetWidth, h: node.offsetHeight })
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(node)
    void document.fonts?.ready.then(update)
    return () => ro.disconnect()
  }, [selected, doc.elements, z])

  useEffect(() => {
    return () => cleanupRef.current?.()
  }, [])

  const sizeMap = () => {
    const map = new Map<string, Size>()
    for (const el of useEditor.getState().doc.elements) {
      const node = refs.current.get(el.id)
      if (node) map.set(el.id, { w: node.offsetWidth, h: node.offsetHeight })
    }
    return map
  }

  const beginDrag = (e: React.PointerEvent<HTMLDivElement>, el: PinElement) => {
    if (e.button !== 0) return
    e.stopPropagation()
    const store = useEditor.getState()
    if (store.editingId === el.id) return
    if (store.selectedId !== el.id) store.select(el.id)
    if (el.locked) return
    e.preventDefault()

    const node = refs.current.get(el.id)
    const w0 = node?.offsetWidth ?? el.width
    const h0 = node?.offsetHeight ?? ('height' in el ? el.height : 100)
    const sizes = sizeMap()
    const start = { cx: e.clientX, cy: e.clientY, x: el.x, y: el.y }
    let moved = false
    setGuides({ v: [], h: [] })

    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - start.cx) / z
      const dy = (ev.clientY - start.cy) / z
      if (!moved) {
        if (Math.hypot(dx, dy) * z < 2.5) return
        moved = true
        useEditor.getState().pushHistory()
      }
      let nextX = start.x + dx
      let nextY = start.y + dy
      if (!ev.altKey) {
        const snap = snapPosition(
          { x: nextX, y: nextY, w: w0, h: h0 },
          el.id,
          useEditor.getState().doc,
          sizes,
          7 / z,
        )
        nextX = snap.x
        nextY = snap.y
        setGuides({ v: snap.v, h: snap.h })
      } else {
        setGuides({ v: [], h: [] })
      }
      useEditor.getState().updateElement(
        el.id,
        { x: Math.round(nextX * 10) / 10, y: Math.round(nextY * 10) / 10 },
        false,
      )
    }
    const finish = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      cleanupRef.current = null
      setGuides({ v: [], h: [] })
    }
    cleanupRef.current = finish
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
  }

  const beginResize = (e: React.PointerEvent, el: PinElement, dir: Dir) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const store = useEditor.getState()
    store.select(el.id)
    if (el.locked) return

    const node = refs.current.get(el.id)
    const x0 = el.x
    const y0 = el.y
    const w0 = node?.offsetWidth ?? el.width
    const h0 = node?.offsetHeight ?? ('height' in el ? el.height : 100)
    const rot = el.rotation
    const isText = el.type === 'text'
    const font0 = isText ? el.fontSize : 0
    const { sx, sy } = DIR[dir]
    const cx0 = x0 + w0 / 2
    const cy0 = y0 + h0 / 2
    const start = { cx: e.clientX, cy: e.clientY }
    let pushed = false

    const move = (ev: PointerEvent) => {
      if (!pushed) {
        pushed = true
        useEditor.getState().pushHistory()
      }
      const rawX = (ev.clientX - start.cx) / z
      const rawY = (ev.clientY - start.cy) / z
      const d = rotatePoint(rawX, rawY, -rot)

      let newW = w0
      let newH = h0
      let newX = x0
      let newY = y0
      let newFont = font0

      if (isText) {
        if (sx !== 0 && sy !== 0) {
          const factorX = (w0 + sx * d.x) / w0
          const factorY = (h0 + sy * d.y) / h0
          const factor = clamp((factorX + factorY) / 2, 0.06, 14)
          newW = Math.max(60, w0 * factor)
          newH = h0 * factor
          newFont = clamp(font0 * factor, 8, 900)
          const anchor = rotatePoint((-sx * w0) / 2, (-sy * h0) / 2, rot)
          const anchorWorld = { x: cx0 + anchor.x, y: cy0 + anchor.y }
          const newAnchor = rotatePoint((-sx * newW) / 2, (-sy * newH) / 2, rot)
          const center = { x: anchorWorld.x - newAnchor.x, y: anchorWorld.y - newAnchor.y }
          newX = center.x - newW / 2
          newY = center.y - newH / 2
        } else if (sx !== 0) {
          newW = Math.max(60, w0 + sx * d.x)
          const anchor = rotatePoint((-sx * w0) / 2, 0, rot)
          const anchorWorld = { x: cx0 + anchor.x, y: cy0 + anchor.y }
          const newAnchor = rotatePoint((-sx * newW) / 2, 0, rot)
          const center = { x: anchorWorld.x - newAnchor.x, y: anchorWorld.y - newAnchor.y }
          newX = center.x - newW / 2
          newY = center.y - h0 / 2
        }
        useEditor.getState().updateElement(
          el.id,
          {
            x: Math.round(newX * 100) / 100,
            y: Math.round(newY * 100) / 100,
            width: Math.round(newW * 100) / 100,
            fontSize: Math.round(newFont * 10) / 10,
          },
          false,
        )
        return
      }

      if (sx !== 0) newW = Math.max(8, w0 + sx * d.x)
      if (sy !== 0) {
        const minH = el.type === 'shape' && el.shape === 'line' ? 3 : 8
        newH = Math.max(minH, h0 + sy * d.y)
      }
      if (ev.shiftKey && sx !== 0 && sy !== 0) {
        const scale = Math.max(newW / w0, newH / h0)
        newW = Math.max(8, w0 * scale)
        newH = Math.max(8, h0 * scale)
      }
      if (sx !== 0 || sy !== 0) {
        const anchor = rotatePoint((-sx * w0) / 2, (-sy * h0) / 2, rot)
        const anchorWorld = { x: cx0 + anchor.x, y: cy0 + anchor.y }
        const newAnchor = rotatePoint((-sx * newW) / 2, (-sy * newH) / 2, rot)
        const center = { x: anchorWorld.x - newAnchor.x, y: anchorWorld.y - newAnchor.y }
        newX = center.x - newW / 2
        newY = center.y - newH / 2
      }
      useEditor.getState().updateElement(
        el.id,
        {
          x: Math.round(newX * 100) / 100,
          y: Math.round(newY * 100) / 100,
          width: Math.round(newW * 100) / 100,
          height: Math.round(newH * 100) / 100,
        },
        false,
      )
    }
    const finish = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      cleanupRef.current = null
    }
    cleanupRef.current = finish
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
  }

  const beginRotate = (e: React.PointerEvent, el: PinElement) => {
    if (e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const store = useEditor.getState()
    store.select(el.id)
    if (el.locked) return
    const node = refs.current.get(el.id)
    const w = node?.offsetWidth ?? el.width
    const h = node?.offsetHeight ?? ('height' in el ? el.height : 100)
    const shell = shellRef.current?.getBoundingClientRect()
    if (!shell) return
    const cx = shell.left + (el.x + w / 2) * z
    const cy = shell.top + (el.y + h / 2) * z
    const startAngle = Math.atan2(e.clientY - cy, e.clientX - cx)
    const startRot = el.rotation
    let pushed = false

    const move = (ev: PointerEvent) => {
      if (!pushed) {
        pushed = true
        useEditor.getState().pushHistory()
      }
      const angle = Math.atan2(ev.clientY - cy, ev.clientX - cx)
      let next = startRot + ((angle - startAngle) * 180) / Math.PI
      if (ev.shiftKey) next = Math.round(next / 15) * 15
      next = Math.round(next * 10) / 10
      useEditor.getState().updateElement(el.id, { rotation: next }, false)
    }
    const finish = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', finish)
      window.removeEventListener('pointercancel', finish)
      cleanupRef.current = null
    }
    cleanupRef.current = finish
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', finish)
    window.addEventListener('pointercancel', finish)
  }

  const commitText = (text: string) => {
    const store = useEditor.getState()
    const el = store.doc.elements.find((item) => item.id === store.editingId)
    if (el && el.type === 'text' && el.text !== text) {
      store.updateElement(el.id, { text }, true)
    }
    store.setEditing(null)
  }

  const handleDeselect = (e: React.PointerEvent) => {
    const target = e.target as HTMLElement
    if (target.closest('[data-element-id]') || target.closest('.handle') || target.closest('.rotate-handle')) return
    useEditor.getState().select(null)
  }

  const hs = 11 / z
  const border = 1.6 / z
  const editText = selected && selected.type === 'text' ? selected : null

  return (
    <div
      ref={workspaceRef}
      className="workspace relative h-full w-full overflow-auto scroll-thin"
      onPointerDown={handleDeselect}
    >
      <div className="flex min-h-full min-w-full p-4 pb-20 pt-20 sm:p-10 lg:p-12 lg:pt-16">
        <div className="m-auto">
          <div
            ref={shellRef}
            className="stage-shell"
            style={{ width: doc.width * z, height: doc.height * z }}
          >
            <div
              id="pin-export-node"
              className="pin-canvas"
              style={{ width: doc.width, height: doc.height, transform: `scale(${z})` }}
            >
              <BackgroundView background={doc.background} />
              {doc.elements.map((el) => (
                <ElementView
                  key={el.id}
                  el={el}
                  selected={selectedId === el.id}
                  hidden={editingId === el.id}
                  onPointerDown={(e) => beginDrag(e, el)}
                  onDoubleClick={() => {
                    if (el.type === 'text' && !el.locked) useEditor.getState().setEditing(el.id)
                  }}
                  elementRef={(node) => {
                    if (node) refs.current.set(el.id, node)
                    else refs.current.delete(el.id)
                  }}
                />
              ))}
            </div>

            <div
              className="overlay-layer"
              style={{ width: doc.width, height: doc.height, transform: `scale(${z})` }}
            >
              {showGrid && (
                <>
                  {[1, 2].map((i) => (
                    <div
                      key={`gv${i}`}
                      className="absolute top-0 bottom-0"
                      style={{ left: (doc.width * i) / 3, width: 1 / z, background: 'rgba(232,54,93,.28)' }}
                    />
                  ))}
                  {[1, 2].map((i) => (
                    <div
                      key={`gh${i}`}
                      className="absolute right-0 left-0"
                      style={{ top: (doc.height * i) / 3, height: 1 / z, background: 'rgba(232,54,93,.28)' }}
                    />
                  ))}
                </>
              )}
              {showSafe && (
                <div
                  className="absolute border border-dashed"
                  style={{
                    inset: `${doc.height * 0.055}px ${doc.width * 0.055}px`,
                    borderWidth: 1.5 / z,
                    borderColor: 'rgba(232,54,93,.55)',
                  }}
                />
              )}
              {guides.v.map((line) => (
                <div
                  key={`v${line}`}
                  className="guide top-0 bottom-0"
                  style={{ left: line, width: Math.max(1, 1.2 / z) }}
                />
              ))}
              {guides.h.map((line) => (
                <div
                  key={`h${line}`}
                  className="guide right-0 left-0"
                  style={{ top: line, height: Math.max(1, 1.2 / z) }}
                />
              ))}

              {selected && selectedBox && !editingId && (
                <div
                  className="selection-box"
                  style={{
                    left: selected.x,
                    top: selected.y,
                    width: selectedBox.w,
                    height: selectedBox.h,
                    transform: `rotate(${selected.rotation}deg)`,
                    outline: `${Math.max(1, 2 / z)}px solid #e8365d`,
                    outlineOffset: 0,
                  }}
                >
                  {!selected.locked &&
                    HANDLE_DIRS.filter((dir) => {
                      if (selected.type !== 'text') return true
                      return dir !== 'n' && dir !== 's'
                    }).map((dir) => (
                      <div
                        key={dir}
                        className="handle"
                        role="presentation"
                        style={{
                          ...HANDLE_POS[dir],
                          width: hs,
                          height: hs,
                          borderWidth: border,
                          transform: 'translate(-50%, -50%)',
                        }}
                        onPointerDown={(e) => beginResize(e, selected, dir)}
                      />
                    ))}
                  {!selected.locked && (
                    <>
                      <div
                        className="rotate-stem"
                        style={{ top: -26 / z, height: 26 / z, width: Math.max(1, 1.2 / z) }}
                      />
                      <div
                        className="rotate-handle"
                        role="presentation"
                        style={{
                          left: '50%',
                          top: -34 / z,
                          width: 22 / z,
                          height: 22 / z,
                          borderWidth: border,
                          transform: 'translate(-50%, -50%)',
                        }}
                        onPointerDown={(e) => beginRotate(e, selected)}
                      >
                        <svg
                          width={11 / z}
                          height={11 / z}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M21 12a9 9 0 1 1-3-6.7" />
                          <path d="M21 3v6h-6" />
                        </svg>
                      </div>
                    </>
                  )}
                </div>
              )}

              {selected && editingId === selected.id && editText && selectedBox && (
                <InlineEditor
                  el={editText}
                  zoom={z}
                  initialHeight={selectedBox.h}
                  onCommit={commitText}
                  onCancel={() => useEditor.getState().setEditing(null)}
                />
              )}
            </div>

            {bgLoading && (
              <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-[#f7f4ef]/75 backdrop-blur-[2px]">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-lg">
                  <Sparkles size={20} className="spin text-rose" />
                </div>
                <div className="rounded-full bg-white px-4 py-2 text-[12px] font-semibold text-ink shadow-md">
                  {bgLoadingNote}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4">
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-xl border border-line bg-white/95 p-1 shadow-[0_10px_30px_-12px_rgba(27,23,35,.28)] backdrop-blur">
          <button
            className="icon-btn !h-8 !w-8"
            onClick={() => useEditor.getState().setZoom(z - 0.1)}
            title="Zoom out"
          >
            <Minus size={14} />
          </button>
          <button
            className="h-8 min-w-[52px] rounded-md px-1 text-[11.5px] font-semibold tabular-nums text-ink-soft hover:bg-paper"
            onClick={() => useEditor.getState().setZoom(z, 'fit')}
            title="Fit to screen"
          >
            {Math.round(z * 100)}%
          </button>
          <button
            className="icon-btn !h-8 !w-8"
            onClick={() => useEditor.getState().setZoom(z + 0.1)}
            title="Zoom in"
          >
            <Plus size={14} />
          </button>
          <span className="mx-0.5 h-5 w-px bg-line" />
          <button
            className={cn('icon-btn !h-8 !w-8', zoomMode === 'fit' && 'is-active')}
            onClick={() => useEditor.getState().setZoom(z, 'fit')}
            title="Fit to screen"
          >
            <Maximize2 size={14} />
          </button>
          <button
            className={cn('icon-btn !h-8 !w-8', showSafe && 'is-active')}
            onClick={() => useEditor.getState().toggleSafe()}
            title="Pinterest safe margins"
          >
            <ShieldCheck size={14} />
          </button>
          <button
            className={cn('icon-btn !h-8 !w-8', showGrid && 'is-active')}
            onClick={() => useEditor.getState().toggleGrid()}
            title="Rule-of-thirds grid"
          >
            <Grid3X3 size={14} />
          </button>
          <span className="mx-1 hidden text-[10.5px] font-semibold tracking-wide text-muted sm:block">
            {doc.width} × {doc.height}
          </span>
        </div>
      </div>
    </div>
  )
}
