import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  ChevronsDown,
  ChevronsUp,
  Copy,
  Image as ImageIcon,
  Italic,
  Lock,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Type,
  Underline,
  Unlock,
  X,
} from 'lucide-react'
import type { ImageFilter, ShapeKind, TextElement } from '../types'
import { FONTS, fontById, fontIdFromStack } from '../data/fonts'
import { PALETTE } from '../data/palettes'
import { fileToImage } from '../lib/image'
import { makeImage } from '../lib/doc'
import { cn, copyText } from '../lib/utils'
import { useEditor } from '../store/editor'
import { useToast } from '../store/toast'
import { CheckRow, ColorField, Field, NumberField, Segmented, SliderField, Toggle } from './controls'

const WEIGHT_LABELS: Record<number, string> = {
  400: 'Regular',
  500: 'Medium',
  600: 'Semibold',
  700: 'Bold',
  800: 'Extrabold',
  900: 'Black',
}

const SHAPES: Array<{ value: ShapeKind; label: string }> = [
  { value: 'rect', label: 'Square' },
  { value: 'ellipse', label: 'Circle' },
  { value: 'line', label: 'Line' },
  { value: 'star', label: 'Star' },
]

function Section({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="inspector-section">
      {(title || action) && (
        <div className="mb-2.5 flex items-center justify-between gap-2">
          {title && <p className="section-title">{title}</p>}
          {action}
        </div>
      )}
      {children}
    </div>
  )
}

function LayerButtons({ id }: { id: string }) {
  const reorder = useEditor((s) => s.reorderElement)
  return (
    <div className="grid grid-cols-4 gap-1.5">
      <button className="btn btn-soft btn-sm !px-0" title="Send to back" onClick={() => reorder(id, 'back')}>
        <ChevronsDown size={14} />
      </button>
      <button className="btn btn-soft btn-sm !px-0" title="Send backward" onClick={() => reorder(id, 'down')}>
        <ArrowDown size={14} />
      </button>
      <button className="btn btn-soft btn-sm !px-0" title="Bring forward" onClick={() => reorder(id, 'up')}>
        <ArrowUp size={14} />
      </button>
      <button className="btn btn-soft btn-sm !px-0" title="Bring to front" onClick={() => reorder(id, 'front')}>
        <ChevronsUp size={14} />
      </button>
    </div>
  )
}

function ElementInspector() {
  const selectedId = useEditor((s) => s.selectedId)
  const el = useEditor((s) => s.doc.elements.find((item) => item.id === s.selectedId) ?? null)
  const doc = useEditor((s) => s.doc)
  const update = useEditor((s) => s.updateElement)
  const remove = useEditor((s) => s.removeElement)
  const duplicate = useEditor((s) => s.duplicateElement)
  const toggleLock = useEditor((s) => s.toggleLock)
  const select = useEditor((s) => s.select)
  const setBackground = useEditor((s) => s.setBackground)
  const push = useToast((s) => s.push)
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  if (!el || !selectedId) return null

  const start = () => useEditor.getState().pushHistory()
  const patch = (value: Parameters<typeof update>[1], history = true) => update(el.id, value, history)
  const measuredHeight = 'height' in el ? el.height : 120
  const width = el.width

  const replaceImage = async (file: File) => {
    setBusy(true)
    try {
      const image = await fileToImage(file)
      if (el.type === 'image') patch({ src: image.src })
      push('Image replaced', 'success')
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not use that image.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-paper text-ink">
          {el.type === 'text' ? (
            <Type size={15} />
          ) : el.type === 'shape' ? (
            <Square size={15} />
          ) : (
            <ImageIcon size={15} />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold capitalize">{el.type}</p>
          <p className="truncate text-[10.5px] text-muted">
            {el.type === 'text'
              ? (el as TextElement).text.replace(/\n/g, ' ').slice(0, 36) || 'Empty text'
              : el.type === 'image'
                ? 'Image layer'
                : `${el.shape} shape`}
          </p>
        </div>
        <button className="icon-btn !h-8 !w-8" onClick={() => select(null)} title="Deselect">
          <X size={15} />
        </button>
      </div>

      {el.locked && (
        <div className="flex items-center gap-2 border-b border-line bg-[#fff8e1] px-4 py-2 text-[11px] text-[#7a5b00]">
          <Lock size={12} /> This layer is locked.
          <button className="ml-auto font-semibold underline" onClick={() => toggleLock(el.id)}>
            Unlock
          </button>
        </div>
      )}

      {el.type === 'text' && (
        <Section title="Content">
          <textarea
            className="input"
            rows={3}
            value={el.text}
            onFocus={start}
            onChange={(e) => patch({ text: e.target.value }, false)}
            placeholder="Type something…"
          />
          <p className="hint mt-1.5">Tip: double-click the text on the canvas to edit in place.</p>
        </Section>
      )}

      {el.type === 'text' && (
        <Section title="Type">
          <div className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="label">Font</span>
                <select
                  className="select"
                  value={fontIdFromStack(el.fontFamily)}
                  onChange={(e) => {
                    const font = fontById(e.target.value)
                    patch({ fontFamily: font.stack, fontWeight: font.defaultWeight })
                  }}
                >
                  {FONTS.map((font) => (
                    <option key={font.id} value={font.id}>
                      {font.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label">Weight</span>
                <select
                  className="select"
                  value={el.fontWeight}
                  onChange={(e) => patch({ fontWeight: Number(e.target.value) })}
                >
                  {Array.from(
                    new Set([...fontById(fontIdFromStack(el.fontFamily)).weights, el.fontWeight]),
                  )
                    .sort((a, b) => a - b)
                    .map((weight) => (
                      <option key={weight} value={weight}>
                        {WEIGHT_LABELS[weight] ?? weight}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            <SliderField
              label="Size"
              value={Math.round(el.fontSize)}
              min={10}
              max={320}
              suffix="px"
              onStart={start}
              onChange={(fontSize) => patch({ fontSize }, false)}
            />
            <div className="flex items-center gap-2">
              <Segmented
                className="flex-1"
                value={el.align}
                onChange={(align) => patch({ align })}
                options={[
                  { value: 'left', icon: <AlignLeft size={13} />, title: 'Align left' },
                  { value: 'center', icon: <AlignCenter size={13} />, title: 'Align center' },
                  { value: 'right', icon: <AlignRight size={13} />, title: 'Align right' },
                ]}
              />
              <div className="flex gap-1">
                {[
                  { key: 'uppercase', icon: 'Aa', active: el.uppercase, title: 'Uppercase' },
                  { key: 'italic', icon: <Italic size={13} />, active: el.italic, title: 'Italic' },
                  { key: 'underline', icon: <Underline size={13} />, active: el.underline, title: 'Underline' },
                ].map((btn) => (
                  <button
                    key={btn.key}
                    title={btn.title}
                    onClick={() => patch({ [btn.key]: !btn.active })}
                    className={cn(
                      'grid h-8 w-8 place-items-center rounded-lg border text-[12px] font-semibold transition-colors',
                      btn.active
                        ? 'border-ink bg-ink text-cream'
                        : 'border-line bg-white text-muted hover:border-line-strong hover:text-ink',
                    )}
                  >
                    {btn.icon}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <SliderField
                label="Line height"
                value={el.lineHeight}
                min={0.8}
                max={2.2}
                step={0.05}
                format={(v) => v.toFixed(2)}
                onStart={start}
                onChange={(lineHeight) => patch({ lineHeight }, false)}
              />
              <SliderField
                label="Letter spacing"
                value={el.letterSpacing}
                min={-3}
                max={24}
                step={0.5}
                onStart={start}
                onChange={(letterSpacing) => patch({ letterSpacing }, false)}
              />
            </div>

            <ColorField
              label="Color"
              value={el.color}
              onStart={start}
              onChange={(color) => patch({ color })}
            />
            <div className="space-y-2 rounded-lg border border-line bg-paper/50 p-2.5">
              <CheckRow
                checked={Boolean(el.highlight)}
                onChange={(on) => patch({ highlight: on ? '#ddf06b' : null })}
                label="Highlight text"
              />
              {el.highlight && (
                <ColorField
                  value={el.highlight}
                  swatches={PALETTE.slice(0, 12)}
                  onStart={start}
                  onChange={(highlight) => patch({ highlight })}
                />
              )}
              <CheckRow
                checked={Boolean(el.shadow)}
                onChange={(shadow) => patch({ shadow })}
                label="Soft text shadow"
              />
            </div>
          </div>
        </Section>
      )}

      {el.type === 'shape' && (
        <Section title="Shape">
          <Segmented
            value={el.shape}
            onChange={(shape) => patch({ shape })}
            options={SHAPES.map((s) => ({ value: s.value, label: s.label }))}
          />
          <div className="mt-3">
            <ColorField
              label="Fill"
              value={el.fill}
              allowNone
              onStart={start}
              onChange={(fill) => patch({ fill })}
            />
          </div>
          {el.shape === 'rect' && (
            <div className="mt-3">
              <SliderField
                label="Corner radius"
                value={el.radius}
                min={0}
                max={200}
                suffix="px"
                onStart={start}
                onChange={(radius) => patch({ radius }, false)}
              />
            </div>
          )}
          <div className="mt-3 space-y-2 rounded-lg border border-line bg-paper/50 p-2.5">
            <CheckRow
              checked={Boolean(el.stroke && el.strokeWidth)}
              onChange={(on) => patch(on ? { stroke: '#1b1723', strokeWidth: 3 } : { stroke: undefined, strokeWidth: 0 })}
              label="Outline"
            />
            {el.stroke && Boolean(el.strokeWidth) && (
              <>
                <ColorField
                  value={el.stroke}
                  onStart={start}
                  onChange={(stroke) => patch({ stroke })}
                />
                <SliderField
                  label="Outline width"
                  value={el.strokeWidth ?? 0}
                  min={1}
                  max={24}
                  suffix="px"
                  onStart={start}
                  onChange={(strokeWidth) => patch({ strokeWidth }, false)}
                />
              </>
            )}
          </div>
        </Section>
      )}

      {el.type === 'image' && (
        <Section title="Image">
          <div className="flex gap-2">
            <button className="btn btn-soft flex-1" onClick={() => fileRef.current?.click()} disabled={busy}>
              {busy ? 'Working…' : 'Replace'}
            </button>
            <button
              className="btn btn-soft flex-1"
              onClick={() => {
                setBackground({ kind: 'image', src: el.src, overlay: '#0f0b14', overlayOpacity: 0.15 })
                push('Image set as background', 'success')
              }}
            >
              <Sparkles size={13} /> Background
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) void replaceImage(file)
              e.target.value = ''
            }}
          />
          <div className="mt-3">
            <Segmented
              value={el.fit}
              onChange={(fit) => patch({ fit })}
              options={[
                { value: 'cover', label: 'Fill' },
                { value: 'contain', label: 'Fit' },
              ]}
            />
          </div>
          <div className="mt-3">
            <label className="block">
              <span className="label">Filter</span>
              <select
                className="select"
                value={el.filter}
                onChange={(e) => patch({ filter: e.target.value as ImageFilter })}
              >
                <option value="none">None</option>
                <option value="warm">Warm</option>
                <option value="fade">Faded</option>
                <option value="mono">Black & white</option>
                <option value="vivid">Vivid</option>
                <option value="cool">Cool</option>
              </select>
            </label>
          </div>
          <div className="mt-3">
            <SliderField
              label="Corner radius"
              value={el.radius}
              min={0}
              max={300}
              suffix="px"
              onStart={start}
              onChange={(radius) => patch({ radius }, false)}
            />
          </div>
        </Section>
      )}

      <Section title="Layout">
        <div className="grid grid-cols-2 gap-2">
          <NumberField
            label="X"
            value={Math.round(el.x)}
            min={-doc.width}
            max={doc.width * 2}
            onStart={start}
            onChange={(x) => patch({ x }, false)}
          />
          <NumberField
            label="Y"
            value={Math.round(el.y)}
            min={-doc.height}
            max={doc.height * 2}
            onStart={start}
            onChange={(y) => patch({ y }, false)}
          />
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <NumberField
            label="Width"
            value={Math.round(width)}
            min={20}
            max={doc.width * 3}
            onStart={start}
            onChange={(value) => patch({ width: value }, false)}
          />
          {el.type !== 'text' ? (
            <NumberField
              label="Height"
              value={Math.round(measuredHeight)}
              min={3}
              max={doc.height * 3}
              onStart={start}
              onChange={(height) => patch({ height }, false)}
            />
          ) : (
            <div>
              <span className="label">Height</span>
              <div className="flex h-9 items-center justify-center rounded-[9px] border border-dashed border-line bg-paper/60 text-[11px] text-muted">
                auto
              </div>
            </div>
          )}
        </div>
        <div className="mt-3">
          <SliderField
            label="Rotation"
            value={el.rotation}
            min={-180}
            max={180}
            step={0.5}
            suffix="°"
            onStart={start}
            onChange={(rotation) => patch({ rotation }, false)}
          />
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            className="btn btn-soft btn-sm"
            onClick={() =>
              patch({ x: Math.round((doc.width - width) / 2) })
            }
          >
            <AlignCenter size={13} /> Center H
          </button>
          <button
            className="btn btn-soft btn-sm disabled:opacity-40"
            disabled={el.type === 'text'}
            onClick={() =>
              patch({ y: Math.round((doc.height - measuredHeight) / 2) })
            }
          >
            <AlignCenter size={13} /> Center V
          </button>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <button className="btn btn-soft btn-sm flex-1" onClick={() => patch({ rotation: 0 })}>
            <RotateCcw size={12} /> Reset rotation
          </button>
        </div>
      </Section>

      <Section title="Layer" action={<span className="text-[10px] text-muted">{el.type}</span>}>
        <LayerButtons id={el.id} />
        <div className="mt-3">
          <SliderField
            label="Opacity"
            value={Math.round(el.opacity * 100)}
            min={0}
            max={100}
            suffix="%"
            onStart={start}
            onChange={(value) => patch({ opacity: value / 100 }, false)}
          />
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <button className="btn btn-soft btn-sm" onClick={() => duplicate(el.id)}>
            <Copy size={13} /> Copy
          </button>
          <button className="btn btn-soft btn-sm" onClick={() => toggleLock(el.id)}>
            {el.locked ? <Unlock size={13} /> : <Lock size={13} />}
            {el.locked ? 'Unlock' : 'Lock'}
          </button>
          <button
            className="btn btn-sm border border-rose/20 bg-rose-soft text-rose hover:bg-[#ffd6df]"
            onClick={() => remove(el.id)}
          >
            <Trash2 size={13} /> Delete
          </button>
        </div>
      </Section>
    </>
  )
}

function CanvasInspector() {
  const doc = useEditor((s) => s.doc)
  const setSize = useEditor((s) => s.setSize)
  const setPanel = useEditor((s) => s.setPanel)
  const setBackground = useEditor((s) => s.setBackground)
  const push = useToast((s) => s.push)
  const [w, setW] = useState(String(doc.width))
  const [h, setH] = useState(String(doc.height))

  useEffect(() => {
    setW(String(doc.width))
    setH(String(doc.height))
  }, [doc.width, doc.height])

  const applySize = () => {
    const width = Number.parseInt(w, 10)
    const height = Number.parseInt(h, 10)
    if (!Number.isFinite(width) || !Number.isFinite(height) || width < 320 || height < 320) {
      push('Use a canvas at least 320 × 320 px', 'error')
      return
    }
    setSize(width, height)
    push('Canvas resized — undo with Ctrl+Z', 'success')
  }

  const copyCaption = async () => {
    if (!doc.caption) return
    const text = `${doc.caption.description}\n\n${doc.caption.hashtags.join(' ')}`
    if (await copyText(text)) push('Caption copied', 'success')
  }

  return (
    <>
      <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
        <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-paper">
          <Sparkles size={15} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold">Canvas</p>
          <p className="text-[10.5px] text-muted">Nothing selected</p>
        </div>
      </div>

      <Section title="Size">
        <div className="grid grid-cols-2 gap-2">
          {[
            { label: 'Pin', w: 1000, h: 1500, note: '2:3' },
            { label: 'Square', w: 1000, h: 1000, note: '1:1' },
            { label: 'Story', w: 1080, h: 1920, note: '9:16' },
            { label: 'Long pin', w: 1000, h: 2100, note: 'tall' },
          ].map((size) => (
            <button
              key={size.label}
              className={cn(
                'rounded-lg border px-2.5 py-2 text-left transition-colors',
                doc.width === size.w && doc.height === size.h
                  ? 'border-ink bg-ink text-cream'
                  : 'border-line bg-white hover:border-line-strong',
              )}
              onClick={() => setSize(size.w, size.h)}
            >
              <span className="block text-[11.5px] font-semibold">{size.label}</span>
              <span
                className={cn(
                  'block text-[9.5px]',
                  doc.width === size.w && doc.height === size.h ? 'text-cream/60' : 'text-muted',
                )}
              >
                {size.w} × {size.h} · {size.note}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-[1fr_1fr_auto] items-end gap-1.5">
          <label className="block">
            <span className="label">W</span>
            <input className="input h-8 px-2 text-[12px]" value={w} onChange={(e) => setW(e.target.value)} />
          </label>
          <label className="block">
            <span className="label">H</span>
            <input className="input h-8 px-2 text-[12px]" value={h} onChange={(e) => setH(e.target.value)} />
          </label>
          <button className="btn btn-soft h-8 px-2.5" onClick={applySize}>
            Apply
          </button>
        </div>
      </Section>

      <Section
        title="Background"
        action={
          <button className="text-[10.5px] font-semibold text-ink underline" onClick={() => setPanel('background')}>
            Edit
          </button>
        }
      >
        {doc.background.kind === 'image' ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-line bg-white p-2">
            <img src={doc.background.src} alt="" className="h-12 w-9 rounded object-cover" />
            <div className="min-w-0 flex-1">
              <p className="text-[11.5px] font-semibold">Photo background</p>
              <p className="text-[10px] text-muted">Tint {Math.round(doc.background.overlayOpacity * 100)}%</p>
            </div>
            <button
              className="text-[10px] font-semibold text-rose"
              onClick={() => setBackground({ kind: 'color', color: '#fff8ef' })}
            >
              Clear
            </button>
          </div>
        ) : (
          <div
            className="h-16 w-full rounded-lg border border-line"
            style={{
              background:
                doc.background.kind === 'gradient'
                  ? `linear-gradient(${doc.background.angle}deg, ${doc.background.from}, ${doc.background.to})`
                  : doc.background.kind === 'color'
                    ? doc.background.color
                    : doc.background.bg,
            }}
          />
        )}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PALETTE.slice(0, 10).map((s) => (
            <button
              key={s.value}
              title={s.name}
              className="swatch !h-5 !w-5"
              style={{ background: s.value }}
              onClick={() => setBackground({ kind: 'color', color: s.value })}
            />
          ))}
        </div>
      </Section>

      <Section title="Pin caption">
        {doc.caption ? (
          <>
            <p className="line-clamp-4 text-[11.5px] leading-relaxed text-ink-soft">
              {doc.caption.description}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {doc.caption.hashtags.slice(0, 5).map((tag) => (
                <span key={tag} className="rounded bg-paper px-1.5 py-0.5 text-[9.5px] text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <button className="btn btn-soft btn-sm" onClick={() => void copyCaption()}>
                Copy caption
              </button>
              <button className="btn btn-soft btn-sm" onClick={() => setPanel('ai')}>
                AI studio
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="text-[11.5px] leading-relaxed text-muted">
              Generate a title, description and hashtags in the AI studio. The caption is saved with
              your pin and ready for export.
            </p>
            <button className="btn btn-soft btn-sm mt-2.5 w-full" onClick={() => setPanel('ai')}>
              <Sparkles size={12} /> Write my caption
            </button>
          </>
        )}
      </Section>

      <Section>
        <div className="rounded-xl border border-line bg-paper/60 p-3">
          <p className="text-[11px] font-semibold text-ink">The 3-second test</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            Squint at your pin. If the headline and one clear promise don't jump out, simplify before
            you publish.
          </p>
        </div>
      </Section>
    </>
  )
}

export function Inspector({ onClose }: { onClose?: () => void }) {
  const selectedId = useEditor((s) => s.selectedId)
  return (
    <aside className="panel w-[312px] flex-none border-r-0 border-l">
      <div className="flex items-center justify-between border-b border-line px-4 py-2">
        <p className="text-[10px] font-bold tracking-[0.12em] uppercase text-muted">
          {selectedId ? 'Element' : 'Design'}
        </p>
        {onClose && (
          <button className="icon-btn !h-7 !w-7" onClick={onClose} title="Close panel">
            <X size={14} />
          </button>
        )}
      </div>
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        {selectedId ? <ElementInspector /> : <CanvasInspector />}
      </div>
    </aside>
  )
}
