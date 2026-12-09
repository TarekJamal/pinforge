import { memo, useState } from 'react'
import { ArrowRight, BookmarkPlus, LayoutTemplate, Sparkles, Trash2 } from 'lucide-react'
import { TEMPLATES, BLANK_TEMPLATE, type TemplateCategory } from '../../data/templates'
import { useEditor } from '../../store/editor'
import { useLibrary, type SavedTemplate } from '../../store/library'
import { useToast } from '../../store/toast'
import { TemplatePreview } from '../TemplatePreview'
import { PinPreview } from '../PinPreview'
import { cn, uid } from '../../lib/utils'

const CATEGORIES: Array<TemplateCategory | 'All'> = [
  'All',
  'Bold',
  'Editorial',
  'Warm',
  'Playful',
  'Minimal',
]

export const TemplatesPanel = memo(function TemplatesPanel() {
  const [category, setCategory] = useState<TemplateCategory | 'All'>('All')
  const [removing, setRemoving] = useState<string | null>(null)
  const applyTemplate = useEditor((s) => s.applyTemplate)
  const doc = useEditor((s) => s.doc)
  const templates = useLibrary((s) => s.templates)
  const saveTemplate = useLibrary((s) => s.saveTemplate)
  const deleteTemplate = useLibrary((s) => s.deleteTemplate)
  const push = useToast((s) => s.push)

  const list = TEMPLATES.filter((t) => category === 'All' || t.category === category)

  const saveCurrent = () => {
    saveTemplate(doc)
    push(`“${doc.name.trim() || 'Untitled'}” saved to My templates`, 'success')
  }

  const applySaved = (tpl: SavedTemplate) => {
    const state = useEditor.getState()
    state.pushHistory()
    state.setDoc({
      id: uid('doc'),
      name: tpl.name,
      width: tpl.width,
      height: tpl.height,
      background: structuredClone(tpl.background),
      elements: structuredClone(tpl.elements),
      caption: null,
      updatedAt: Date.now(),
    })
    state.setMobilePanel(false)
    push(`${tpl.name} template applied — undo anytime`, 'success')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-rose-soft text-rose">
            <LayoutTemplate size={15} />
          </span>
          <h2 className="text-[15px] font-bold tracking-tight">Templates</h2>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          Start with a designer layout. Every layer stays editable.
        </p>
        <button
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-line-strong bg-white px-2.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-ink hover:bg-paper/60"
          onClick={saveCurrent}
          title="Save the current design as a reusable template"
        >
          <BookmarkPlus size={13} className="text-rose" />
          Save current design as template
        </button>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
        {templates.length > 0 && (
          <div className="mt-1 mb-1">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10.5px] font-bold tracking-wider text-muted uppercase">
                My templates
              </p>
              <span className="rounded-full bg-paper px-2 py-0.5 text-[9px] font-semibold text-muted">
                {templates.length}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {templates.map((tpl) => (
                <div key={tpl.id} className="thumb-card group relative text-left">
                  <button
                    className="block w-full text-left"
                    onClick={() => applySaved(tpl)}
                    title={`Apply ${tpl.name}`}
                  >
                    <div className="thumb-frame">
                      <PinPreview
                        background={tpl.background}
                        elements={tpl.elements}
                        width={tpl.width}
                        height={tpl.height}
                      />
                    </div>
                    <span className="thumb-label text-ink">
                      <span className="truncate">{tpl.name}</span>
                      <span className="flex-none text-[9px] font-medium text-muted">Mine</span>
                    </span>
                  </button>
                  <button
                    className="absolute top-1.5 right-1.5 grid h-6 w-6 place-items-center rounded-md bg-white/90 text-muted shadow-sm transition-colors hover:text-rose"
                    title="Delete template"
                    onClick={(e) => {
                      e.stopPropagation()
                      setRemoving(tpl.id)
                    }}
                  >
                    <Trash2 size={12} />
                  </button>
                  {removing === tpl.id && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 bg-ink/75 p-2 text-center backdrop-blur-[2px]">
                      <p className="text-[10px] font-semibold text-white">Delete template?</p>
                      <div className="flex gap-1">
                        <button
                          className="rounded-md bg-rose px-2 py-1 text-[9px] font-bold text-white"
                          onClick={() => {
                            deleteTemplate(tpl.id)
                            setRemoving(null)
                            push(`Deleted “${tpl.name}”`, 'success')
                          }}
                        >
                          Delete
                        </button>
                        <button
                          className="rounded-md bg-white px-2 py-1 text-[9px] font-bold text-ink"
                          onClick={() => setRemoving(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3.5 h-px bg-line" />
          </div>
        )}

        <div className="-mx-1 flex flex-wrap gap-1.5 px-1 py-3">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'h-7 flex-none rounded-full border px-2.5 text-[11px] font-semibold transition-colors',
                category === c
                  ? 'border-ink bg-ink text-cream'
                  : 'border-line bg-white text-muted hover:border-line-strong hover:text-ink',
              )}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            className="thumb-card group text-left"
            onClick={() => {
              applyTemplate(BLANK_TEMPLATE)
              useEditor.getState().setMobilePanel(false)
              push('Blank canvas ready', 'success')
            }}
          >
            <TemplatePreview template={BLANK_TEMPLATE} />
            <span className="thumb-label text-ink">
              Blank
              <span className="text-[9px] font-medium text-muted">start fresh</span>
            </span>
          </button>
          {list.map((tpl) => (
            <button
              key={tpl.id}
              className="thumb-card group text-left"
              title={tpl.hint}
              onClick={() => {
                applyTemplate(tpl)
                useEditor.getState().setMobilePanel(false)
                push(`${tpl.name} applied — undo anytime`, 'success')
              }}
            >
              <TemplatePreview template={tpl} />
              <span className="thumb-label text-ink">
                <span className="truncate">{tpl.name}</span>
                <span className="flex-none text-[9px] font-medium text-muted">{tpl.category}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-line bg-paper/70 p-3">
          <Sparkles size={14} className="mt-0.5 flex-none text-violet" />
          <p className="text-[11.5px] leading-relaxed text-muted">
            <span className="font-semibold text-ink">Pro move:</span> pick a template, then use AI
            copy to rewrite every headline in one click.
          </p>
        </div>

        <button
          className="mt-3 flex w-full items-center justify-between rounded-xl border border-line bg-white px-3 py-2.5 text-left transition-colors hover:border-ink"
          onClick={() => useEditor.getState().setPanel('ai')}
        >
          <span className="text-[12px] font-semibold">Write copy with AI</span>
          <ArrowRight size={14} className="text-muted" />
        </button>
      </div>
    </div>
  )
})
