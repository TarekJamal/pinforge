import { memo } from 'react'
import { Plus, Type } from 'lucide-react'
import { FONTS, fontById } from '../../data/fonts'
import { TEXT_PRESETS } from '../../data/presets'
import { makeText } from '../../lib/doc'
import { useEditor } from '../../store/editor'
import { useToast } from '../../store/toast'

export const TextPanel = memo(function TextPanel() {
  const selected = useEditor((s) => s.doc.elements.find((el) => el.id === s.selectedId) ?? null)
  const push = useToast((s) => s.push)
  const isText = selected?.type === 'text'

  const applyPreset = (presetId: string) => {
    const preset = TEXT_PRESETS.find((p) => p.id === presetId)
    if (!preset) return
    const store = useEditor.getState()
    const target = store.doc.elements.find((el) => el.id === store.selectedId)
    if (target && target.type === 'text') {
      const { text: _text, ...style } = preset.style
      void _text
      store.updateElement(target.id, style, true)
      push('Style applied to your text', 'success')
    } else {
      store.addElement(makeText(store.doc, { presetId }))
      push('Text added — double-click it to type', 'success')
    }
  }

  const applyFont = (fontId: string) => {
    const font = fontById(fontId)
    const store = useEditor.getState()
    const target = store.doc.elements.find((el) => el.id === store.selectedId)
    if (target && target.type === 'text') {
      store.updateElement(target.id, { fontFamily: font.stack, fontWeight: font.defaultWeight }, true)
      push(`${font.label} applied`, 'success')
    } else {
      const el = makeText(store.doc, { text: 'Your text here' })
      store.addElement({
        ...el,
        fontFamily: font.stack,
        fontWeight: font.defaultWeight,
        fontSize: font.category === 'Script' ? 96 : font.category === 'Display' ? 64 : 52,
      })
      push('Text added — double-click it to type', 'success')
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-violet-soft text-violet">
            <Type size={15} />
          </span>
          <h2 className="text-[15px] font-bold tracking-tight">Text</h2>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          {isText ? (
            <>
              Restyling:{' '}
              <span className="font-semibold text-ink">“{selected.text.trim().slice(0, 28) || 'empty text'}”</span>
            </>
          ) : (
            'Click a style to add it, or select text to restyle it.'
          )}
        </p>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
        <p className="section-title pt-4 pb-2">Text styles</p>
        <div className="grid gap-2">
          {TEXT_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => applyPreset(preset.id)}
              className="group flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3 text-left transition-all hover:border-ink hover:shadow-[0_6px_18px_-12px_rgba(27,23,35,.5)] active:translate-y-px"
            >
              <span className="min-w-0 flex-1">
                <span
                  className="block truncate text-ink"
                  style={{
                    fontFamily: preset.style.fontFamily,
                    fontWeight: preset.style.fontWeight,
                    fontSize: preset.id === 'display' ? 22 : preset.id === 'heading' ? 21 : preset.id === 'script' ? 25 : 15,
                    letterSpacing: preset.id === 'kicker' ? 2 : 0,
                    textTransform: preset.id === 'kicker' ? 'uppercase' : 'none',
                    fontStyle: preset.id === 'heading' && preset.style.italic ? 'italic' : 'normal',
                    lineHeight: 1.2,
                  }}
                >
                  {preset.sample}
                </span>
                <span className="mt-1 block text-[10px] font-medium text-muted">{preset.label}</span>
              </span>
              <span className="grid h-6 w-6 flex-none place-items-center rounded-full border border-line text-muted transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-cream">
                <Plus size={12} />
              </span>
            </button>
          ))}
        </div>

        <p className="section-title pt-5 pb-2">Fonts</p>
        <div className="overflow-hidden rounded-xl border border-line bg-white">
          {FONTS.map((font) => (
            <button
              key={font.id}
              onClick={() => applyFont(font.id)}
              className="flex w-full items-center justify-between gap-3 border-b border-line px-3.5 py-2.5 text-left last:border-0 hover:bg-paper/70"
            >
              <span className="flex min-w-0 items-baseline gap-2.5">
                <span
                  className="w-6 flex-none text-[17px] leading-none text-ink"
                  style={{ fontFamily: font.stack, fontWeight: font.defaultWeight }}
                >
                  Aa
                </span>
                <span className="truncate text-[12px] font-medium">{font.label}</span>
              </span>
              <span className="flex-none text-[9.5px] font-semibold tracking-wider text-muted uppercase">
                {font.category}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Tip: double-click any text on the canvas to edit it inline. Add line breaks with Enter.
        </p>
      </div>
    </div>
  )
})
