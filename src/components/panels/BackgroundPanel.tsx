import { memo, useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Image as ImageIcon, Sparkles, Upload, Wand2 } from 'lucide-react'
import type { Background, PatternKind } from '../../types'
import { GRADIENTS, PALETTE, PATTERN_COLORS } from '../../data/palettes'
import { patternSvg } from '../../lib/background'
import { fileToImage } from '../../lib/image'
import { useEditor } from '../../store/editor'
import { useToast } from '../../store/toast'
import { ColorField, Field, Segmented, SliderField } from '../controls'
import { cn } from '../../lib/utils'

const PATTERNS: Array<{ id: PatternKind; label: string }> = [
  { id: 'dots', label: 'Dots' },
  { id: 'grid', label: 'Grid' },
  { id: 'arches', label: 'Arches' },
  { id: 'checks', label: 'Checks' },
  { id: 'waves', label: 'Waves' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'terrazzo', label: 'Terrazzo' },
]

type Mode = 'color' | 'gradient' | 'pattern' | 'photo'

export const BackgroundPanel = memo(function BackgroundPanel() {
  const background = useEditor((s) => s.doc.background)
  const setBackground = useEditor((s) => s.setBackground)
  const push = useToast((s) => s.push)
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<Mode>(() =>
    background.kind === 'image'
      ? 'photo'
      : background.kind === 'pattern'
        ? 'pattern'
        : background.kind === 'gradient'
          ? 'gradient'
          : 'color',
  )

  useEffect(() => {
    if (background.kind === 'image' && mode !== 'photo') setMode('photo')
  }, [background.kind, mode])

  const uploadBackground = async (file: File) => {
    setBusy(true)
    try {
      const image = await fileToImage(file, 1800)
      setBackground({ kind: 'image', src: image.src, overlay: '#0f0b14', overlayOpacity: 0.18 })
      push('Photo background applied', 'success')
      setMode('photo')
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not use that image.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-mint text-[#2f6b4c]">
            <ImageIcon size={15} />
          </span>
          <h2 className="text-[15px] font-bold tracking-tight">Background</h2>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          Set the mood before you add the message.
        </p>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
        <div className="sticky top-0 z-10 -mx-3.5 bg-white/95 px-3.5 pt-3 pb-2 backdrop-blur">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'color', label: 'Color' },
              { value: 'gradient', label: 'Gradient' },
              { value: 'pattern', label: 'Pattern' },
              { value: 'photo', label: 'Photo' },
            ]}
          />
        </div>

        {mode === 'color' && (
          <div className="pt-3">
            <p className="section-title pb-2">Solid colors</p>
            <div className="grid grid-cols-8 gap-2">
              {PALETTE.map((swatch) => (
                <button
                  key={swatch.value}
                  title={swatch.name}
                  onClick={() => setBackground({ kind: 'color', color: swatch.value })}
                  className={cn(
                    'aspect-square w-full rounded-lg border border-black/10 transition-transform hover:scale-105',
                    background.kind === 'color' &&
                      background.color.toLowerCase() === swatch.value.toLowerCase() &&
                      'outline-2 outline-offset-2 outline-ink',
                  )}
                  style={{ background: swatch.value }}
                />
              ))}
            </div>
            <div className="mt-4">
              <ColorField
                label="Custom color"
                value={background.kind === 'color' ? background.color : '#fff8ef'}
                onChange={(color) => setBackground({ kind: 'color', color })}
              />
            </div>
          </div>
        )}

        {mode === 'gradient' && (
          <div className="pt-3">
            <p className="section-title pb-2">Gradient presets</p>
            <div className="grid grid-cols-2 gap-2">
              {GRADIENTS.map((g) => (
                <button
                  key={g.name}
                  onClick={() =>
                    setBackground({ kind: 'gradient', from: g.from, to: g.to, angle: g.angle })
                  }
                  className="group text-left"
                >
                  <span
                    className="block h-16 w-full rounded-lg border border-black/5 transition-transform group-hover:scale-[1.02]"
                    style={{ background: `linear-gradient(${g.angle}deg, ${g.from}, ${g.to})` }}
                  />
                  <span className="mt-1 block text-[10.5px] font-semibold text-ink-soft">{g.name}</span>
                </button>
              ))}
            </div>

            {background.kind === 'gradient' && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <ColorField
                    label="From"
                    value={background.from}
                    onChange={(from) => setBackground({ ...background, from })}
                  />
                  <ColorField
                    label="To"
                    value={background.to}
                    onChange={(to) => setBackground({ ...background, to })}
                  />
                </div>
                <SliderField
                  label="Angle"
                  value={background.angle}
                  min={0}
                  max={360}
                  suffix="°"
                  onStart={() => useEditor.getState().pushHistory()}
                  onChange={(angle) => setBackground({ ...background, angle }, false)}
                />
              </div>
            )}
          </div>
        )}

        {mode === 'pattern' && (
          <div className="pt-3">
            <p className="section-title pb-2">Pattern library</p>
            <div className="grid grid-cols-2 gap-2">
              {PATTERNS.map((pattern, index) => {
                const colors = PATTERN_COLORS[index % PATTERN_COLORS.length]
                return (
                  <button
                    key={pattern.id}
                    onClick={() =>
                      setBackground({
                        kind: 'pattern',
                        pattern: pattern.id,
                        bg: background.kind === 'pattern' ? background.bg : colors.bg,
                        fg: background.kind === 'pattern' ? background.fg : colors.fg,
                        scale: background.kind === 'pattern' ? background.scale : 90,
                      })
                    }
                    className="group text-left"
                  >
                    <span
                      className="block h-16 w-full rounded-lg border border-black/5"
                      style={{
                        backgroundColor: colors.bg,
                        backgroundImage: `url("${patternSvg(pattern.id, colors.fg, 40)}")`,
                        backgroundSize: '24px 24px',
                      }}
                    />
                    <span className="mt-1 block text-[10.5px] font-semibold text-ink-soft">
                      {pattern.label}
                    </span>
                  </button>
                )
              })}
            </div>

            {background.kind === 'pattern' && (
              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <ColorField
                    label="Base"
                    value={background.bg}
                    onChange={(bg) => setBackground({ ...background, bg })}
                  />
                  <ColorField
                    label="Ink"
                    value={background.fg}
                    onChange={(fg) => setBackground({ ...background, fg })}
                  />
                </div>
                <SliderField
                  label="Pattern size"
                  value={background.scale}
                  min={24}
                  max={220}
                  suffix="px"
                  onStart={() => useEditor.getState().pushHistory()}
                  onChange={(scale) => setBackground({ ...background, scale }, false)}
                />
              </div>
            )}
          </div>
        )}

        {mode === 'photo' && (
          <div className="pt-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void uploadBackground(file)
                e.target.value = ''
              }}
            />

            {background.kind === 'image' ? (
              <>
                <div className="overflow-hidden rounded-xl border border-line">
                  <img src={background.src} alt="Current background" className="aspect-[2/3] w-full object-cover" />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button className="btn btn-soft" onClick={() => fileRef.current?.click()}>
                    <Upload size={14} /> Replace
                  </button>
                  <button
                    className="btn btn-soft"
                    onClick={() => setBackground({ kind: 'color', color: '#fff8ef' })}
                  >
                    Remove
                  </button>
                </div>
                <div className="mt-4 space-y-3 rounded-xl border border-line bg-paper/60 p-3">
                  <p className="section-title">Text legibility</p>
                  <ColorField
                    label="Tint"
                    value={background.overlay}
                    swatches={[
                      { name: 'Ink', value: '#0f0b14' },
                      { name: 'Cream', value: '#fff8ef' },
                      { name: 'Plum', value: '#3b1f4d' },
                      { name: 'Ocean', value: '#0f2a43' },
                      { name: 'Rose', value: '#5a1020' },
                      { name: 'Sage', value: '#20352a' },
                    ]}
                    onChange={(overlay) => setBackground({ ...background, overlay })}
                  />
                  <SliderField
                    label="Tint strength"
                    value={Math.round(background.overlayOpacity * 100)}
                    min={0}
                    max={90}
                    suffix="%"
                    onStart={() => useEditor.getState().pushHistory()}
                    onChange={(value) =>
                      setBackground({ ...background, overlayOpacity: value / 100 }, false)
                    }
                  />
                </div>
              </>
            ) : (
              <button
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-white/70 px-4 py-10 text-center transition-colors hover:border-ink hover:bg-white disabled:opacity-60"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full bg-paper">
                  {busy ? (
                    <span className="spin h-4 w-4 rounded-full border-2 border-line border-t-ink" />
                  ) : (
                    <Upload size={17} />
                  )}
                </span>
                <span className="text-[12px] font-semibold">
                  {busy ? 'Processing…' : 'Upload a photo'}
                </span>
                <span className="text-[10.5px] text-muted">Or generate one with AI below</span>
              </button>
            )}

            <div className="mt-4 rounded-xl bg-gradient-to-br from-violet-soft via-white to-rose-soft p-3.5">
              <div className="flex items-center gap-2">
                <Wand2 size={15} className="text-violet" />
                <p className="text-[12.5px] font-semibold">Generate a background</p>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Describe a scene and let AI paint a pin-ready backdrop. Free, no key required.
              </p>
              <button
                className="btn btn-dark mt-2.5 h-8 w-full text-[12px]"
                onClick={() => useEditor.getState().setPanel('ai')}
              >
                <Sparkles size={13} /> Open AI backgrounds
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-lg border border-line px-3 py-2">
              <span className="text-[10.5px] text-muted">Photo credits</span>
              <span className="flex items-center gap-1 text-[10.5px] font-semibold text-ink-soft">
                Your own images stay private <ArrowUpRight size={11} />
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
})
