import { memo, useState } from 'react'
import { ArrowRight, LayoutTemplate, Sparkles } from 'lucide-react'
import { TEMPLATES, BLANK_TEMPLATE, type TemplateCategory } from '../../data/templates'
import { useEditor } from '../../store/editor'
import { useToast } from '../../store/toast'
import { TemplatePreview } from '../TemplatePreview'
import { cn } from '../../lib/utils'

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
  const applyTemplate = useEditor((s) => s.applyTemplate)
  const push = useToast((s) => s.push)

  const list = TEMPLATES.filter((t) => category === 'All' || t.category === category)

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
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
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
