import { Image as ImageIcon, LayoutTemplate, Shapes, Sparkles, Type, X } from 'lucide-react'
import type { PanelTab } from '../store/editor'
import { useEditor } from '../store/editor'
import { TemplatesPanel } from './panels/TemplatesPanel'
import { TextPanel } from './panels/TextPanel'
import { ElementsPanel } from './panels/ElementsPanel'
import { BackgroundPanel } from './panels/BackgroundPanel'
import { AiPanel } from './panels/AiPanel'
import { cn } from '../lib/utils'

const TABS: Array<{ id: PanelTab; label: string; icon: typeof Type }> = [
  { id: 'templates', label: 'Templates', icon: LayoutTemplate },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'elements', label: 'Elements', icon: Shapes },
  { id: 'background', label: 'Backdrop', icon: ImageIcon },
  { id: 'ai', label: 'AI', icon: Sparkles },
]

export function LeftPanel({ onClose }: { onClose?: () => void }) {
  const panel = useEditor((s) => s.panel)
  const setPanel = useEditor((s) => s.setPanel)

  return (
    <aside className="panel w-[324px] flex-none">
      <div className="flex items-stretch gap-0.5 border-b border-line bg-paper/60 p-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.id}
              className={cn('panel-tab', panel === tab.id && 'is-active')}
              onClick={() => setPanel(tab.id)}
              title={tab.label}
            >
              <Icon size={16} strokeWidth={2} />
              <span className="truncate">{tab.label}</span>
            </button>
          )
        })}
        {onClose && (
          <button
            className="ml-0.5 grid w-7 flex-none place-items-center rounded-lg text-muted hover:bg-white hover:text-ink"
            onClick={onClose}
            title="Close"
          >
            <X size={15} />
          </button>
        )}
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        {panel === 'templates' && <TemplatesPanel />}
        {panel === 'text' && <TextPanel />}
        {panel === 'elements' && <ElementsPanel />}
        {panel === 'background' && <BackgroundPanel />}
        {panel === 'ai' && <AiPanel />}
      </div>
    </aside>
  )
}
