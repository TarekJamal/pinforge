import { useEffect } from 'react'
import { LayoutTemplate, SlidersHorizontal, Sparkles, Type, Shapes } from 'lucide-react'
import { Header } from './components/Header'
import { LeftPanel } from './components/LeftPanel'
import { CanvasArea } from './components/CanvasArea'
import { Inspector } from './components/Inspector'
import { AiCopyDialog } from './components/AiCopyDialog'
import { ExportDialog } from './components/ExportDialog'
import { LibraryDialog } from './components/LibraryDialog'
import { ProductStudio } from './components/ProductStudio'
import { SettingsDialog } from './components/SettingsDialog'
import { Toasts } from './components/Toasts'
import { useEditor } from './store/editor'
import { useLibrary } from './store/library'
import { useSettings } from './store/settings'
import { saveDoc } from './lib/storage'
import { isTypingTarget } from './lib/utils'

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
}

export default function App() {
  const mobilePanelOpen = useEditor((s) => s.mobilePanelOpen)
  const mobileInspectorOpen = useEditor((s) => s.mobileInspectorOpen)
  const panel = useEditor((s) => s.panel)
  const setMobilePanel = useEditor((s) => s.setMobilePanel)
  const setMobileInspector = useEditor((s) => s.setMobileInspector)

  useEffect(() => {
    void useLibrary.getState().hydrate()
  }, [])

  useEffect(() => {
    let timer: number | undefined
    const unsubscribe = useEditor.subscribe((state, prev) => {
      if (state.doc === prev.doc) return
      useEditor.getState().markSaveState('saving')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const result = saveDoc(useEditor.getState().doc)
        useEditor.getState().markSaveState(result.ok ? 'saved' : 'error', result.error ?? null)
      }, 500)
    })
    const flush = () => {
      saveDoc(useEditor.getState().doc)
    }
    window.addEventListener('beforeunload', flush)
    return () => {
      unsubscribe()
      window.clearTimeout(timer)
      window.removeEventListener('beforeunload', flush)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return
      const store = useEditor.getState()
      if (store.dialog || store.copyDialogOpen || useSettings.getState().settingsOpen) return
      const mod = e.metaKey || e.ctrlKey
      const key = e.key.toLowerCase()
      const selected = store.selectedId
        ? store.doc.elements.find((el) => el.id === store.selectedId)
        : null

      if (mod && key === 'z') {
        e.preventDefault()
        if (e.shiftKey) store.redo()
        else store.undo()
        return
      }
      if (mod && key === 'y') {
        e.preventDefault()
        store.redo()
        return
      }
      if (mod && key === 'd' && selected) {
        e.preventDefault()
        store.duplicateElement(selected.id)
        return
      }
      if (mod && key === 's') {
        e.preventDefault()
        store.setEditing(null)
        store.openDialog('export')
        return
      }
      if (e.key === 'Escape') {
        if (store.editingId) store.setEditing(null)
        else store.select(null)
        return
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selected) {
        if (selected.locked) return
        e.preventDefault()
        store.removeElement(selected.id)
        return
      }
      if (selected && !selected.locked && ARROWS[e.key]) {
        e.preventDefault()
        const [dx, dy] = ARROWS[e.key]
        const step = e.shiftKey ? 10 : 1
        store.pushHistory()
        store.updateElement(
          selected.id,
          { x: selected.x + dx * step, y: selected.y + dy * step },
          false,
        )
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const openTool = (tab: 'templates' | 'text' | 'elements' | 'ai') => {
    const store = useEditor.getState()
    if (store.mobilePanelOpen && store.panel === tab) {
      store.setMobilePanel(false)
    } else {
      store.setPanel(tab)
      store.setMobilePanel(true)
    }
  }

  const mobileTools = [
    { id: 'templates' as const, label: 'Templates', icon: LayoutTemplate },
    { id: 'text' as const, label: 'Text', icon: Type },
    { id: 'elements' as const, label: 'Add', icon: Shapes },
    { id: 'ai' as const, label: 'AI', icon: Sparkles },
  ]

  return (
    <div className="flex h-full flex-col">
      <Header />
      <main className="flex min-h-0 flex-1">
        <div className="panel-desktop flex flex-none">
          <LeftPanel />
        </div>
        <div className="relative min-w-0 flex-1">
          <CanvasArea />
        </div>
        <div className="inspector-desktop flex flex-none">
          <Inspector />
        </div>
      </main>

      <nav className="mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-2 pt-1.5 pb-[max(6px,env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto flex max-w-md items-center justify-around">
          {mobileTools.map((tool) => {
            const Icon = tool.icon
            const active = mobilePanelOpen && panel === tool.id
            return (
              <button
                key={tool.id}
                onClick={() => openTool(tool.id)}
                className={
                  'flex min-w-[52px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[9px] font-semibold ' +
                  (active ? 'bg-ink text-cream' : 'text-muted hover:text-ink')
                }
              >
                <Icon size={17} className={active ? 'text-lime' : ''} />
                {tool.label}
              </button>
            )
          })}
          <button
            onClick={() => setMobileInspector(true)}
            className="flex min-w-[52px] flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[9px] font-semibold text-muted hover:text-ink"
          >
            <SlidersHorizontal size={17} />
            Design
          </button>
        </div>
      </nav>

      {mobilePanelOpen && (
        <div className="mobile-only fixed inset-0 z-[80]">
          <button
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setMobilePanel(false)}
            aria-label="Close tools"
          />
          <div className="pop-in absolute inset-y-0 left-0 flex w-[min(92vw,344px)] shadow-2xl">
            <LeftPanel onClose={() => setMobilePanel(false)} />
          </div>
        </div>
      )}

      {mobileInspectorOpen && (
        <div className="mobile-only fixed inset-0 z-[80]">
          <button
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            onClick={() => setMobileInspector(false)}
            aria-label="Close inspector"
          />
          <div className="pop-in absolute inset-y-0 right-0 flex w-[min(92vw,340px)] shadow-2xl">
            <Inspector onClose={() => setMobileInspector(false)} />
          </div>
        </div>
      )}

      <AiCopyDialog />
      <ExportDialog />
      <LibraryDialog />
      <ProductStudio />
      <SettingsDialog />
      <Toasts />
    </div>
  )
}
