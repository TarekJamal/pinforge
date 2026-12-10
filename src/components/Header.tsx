import { useState } from 'react'
import { Check, CloudOff, FolderOpen, Loader2, Package, Pin, Redo2, Settings2, Sparkles, Undo2 } from 'lucide-react'
import { pinItToPinterest } from '../lib/pinit'
import { useEditor } from '../store/editor'
import { useSettings } from '../store/settings'
import { useToast } from '../store/toast'
import { cn } from '../lib/utils'

export function Header() {
  const doc = useEditor((s) => s.doc)
  const updateDoc = useEditor((s) => s.updateDoc)
  const undo = useEditor((s) => s.undo)
  const redo = useEditor((s) => s.redo)
  const canUndo = useEditor((s) => s.history.length > 0)
  const canRedo = useEditor((s) => s.future.length > 0)
  const saveState = useEditor((s) => s.saveState)
  const saveNote = useEditor((s) => s.saveNote)
  const openDialog = useEditor((s) => s.openDialog)
  const setCopyDialogOpen = useEditor((s) => s.setCopyDialogOpen)
  const setSettingsOpen = useSettings((s) => s.setSettingsOpen)
  const push = useToast((s) => s.push)
  const [pinning, setPinning] = useState(false)

  const pinIt = async () => {
    const node = document.getElementById('pin-export-node')
    if (!node) {
      push('The canvas is not ready yet. Try again in a moment.', 'error')
      return
    }
    setPinning(true)
    try {
      useEditor.getState().setEditing(null)
      await new Promise((resolve) => setTimeout(resolve, 80))
      const result = await pinItToPinterest(node, doc, doc.caption)
      push(
        result.blocked
          ? `Pin downloaded${result.copied ? ' + caption copied' : ''} — allow pop-ups to open Pinterest`
          : `Pin downloaded${result.copied ? ' + caption copied' : ''} — drop the PNG into the Pinterest tab`,
        'success',
      )
    } catch (err) {
      push(err instanceof Error ? err.message : 'The export failed.', 'error')
    } finally {
      setPinning(false)
    }
  }

  return (
    <header className="flex h-[65px] flex-none items-center gap-2.5 border-b border-line bg-white/90 px-3 backdrop-blur sm:px-4">
      <div className="flex flex-none items-center gap-2.5">
        <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-rose text-cream shadow-[0_3px_10px_-3px_rgba(232,54,93,.7)]">
          <Pin size={19} className="-rotate-12" fill="currentColor" strokeWidth={1} />
          <span className="absolute -right-1 -bottom-1 grid h-4 w-4 place-items-center rounded-full border-2 border-white bg-lime text-[9px] font-black text-ink">
            F
          </span>
        </div>
        <div className="hidden leading-none sm:block">
          <div className="flex items-center gap-1.5">
            <span className="text-[16px] font-extrabold tracking-tight">PinForge</span>
            <span className="rounded bg-lime px-1.5 py-0.5 text-[8px] font-black tracking-wider text-ink">
              FREE
            </span>
          </div>
          <span className="mt-0.5 block text-[10px] font-medium text-muted">
            AI Pinterest pin maker
          </span>
        </div>
      </div>

      <div className="mx-1 hidden h-7 w-px flex-none bg-line md:block" />

      <div className="flex min-w-0 flex-1 items-center gap-2">
        <input
          value={doc.name}
          aria-label="Design name"
          onFocus={() => useEditor.getState().pushHistory()}
          onChange={(e) => updateDoc({ name: e.target.value }, false)}
          className="min-w-0 max-w-[280px] flex-1 truncate rounded-md border border-transparent px-1.5 py-1 text-[13px] font-semibold outline-none transition-colors hover:border-line focus:border-line focus:bg-paper/60"
        />
        <span
          title={saveNote ?? undefined}
          className={cn(
            'hidden flex-none items-center gap-1 text-[10px] font-medium lg:flex',
            saveState === 'error' ? 'text-rose' : 'text-muted',
          )}
        >
          {saveState === 'saving' ? (
            <>
              <Loader2 size={11} className="spin" /> Saving
            </>
          ) : saveState === 'error' ? (
            <>
              <CloudOff size={11} /> Not saved
            </>
          ) : (
            <>
              <Check size={11} className="text-[#4f8a5b]" /> Saved
            </>
          )}
        </span>
      </div>

      <div className="flex flex-none items-center gap-0.5">
        <button className="icon-btn" onClick={undo} disabled={!canUndo} title="Undo (Ctrl+Z)">
          <Undo2 size={16} />
        </button>
        <button className="icon-btn" onClick={redo} disabled={!canRedo} title="Redo (Ctrl+Shift+Z)">
          <Redo2 size={16} />
        </button>
        <span className="mx-1 hidden h-5 w-px bg-line sm:block" />
        <button
          className="btn btn-soft hidden lg:inline-flex"
          onClick={() => openDialog('library')}
          title="My pins"
        >
          <FolderOpen size={14} className="text-ink-soft" />
          My pins
        </button>
        <button
          className="icon-btn lg:hidden"
          onClick={() => openDialog('library')}
          title="My pins"
        >
          <FolderOpen size={16} />
        </button>
        <button
          className="btn btn-soft hidden md:inline-flex"
          onClick={() => openDialog('product')}
          title="Product Pin Studio"
        >
          <Package size={14} className="text-rose" />
          Product pin
        </button>
        <button
          className="icon-btn md:hidden"
          onClick={() => openDialog('product')}
          title="Product Pin Studio"
        >
          <Package size={16} className="text-rose" />
        </button>
        <button
          className="icon-btn hidden md:inline-flex"
          onClick={() => void pinIt()}
          disabled={pinning}
          title="Pin it: download the PNG, copy the caption, and open Pinterest"
        >
          {pinning ? <Loader2 size={16} className="spin" /> : <Pin size={16} className="text-rose" />}
        </button>
        <button
          className="btn btn-soft hidden sm:inline-flex"
          onClick={() => setCopyDialogOpen(true)}
          title="AI copy studio"
        >
          <Sparkles size={14} className="text-violet" />
          <span className="hidden lg:inline">AI copy</span>
        </button>
        <button
          className="icon-btn sm:hidden"
          onClick={() => setCopyDialogOpen(true)}
          title="AI copy studio"
        >
          <Sparkles size={16} className="text-violet" />
        </button>
        <button
          className="btn btn-primary ml-1"
          onClick={() => {
            useEditor.getState().setEditing(null)
            openDialog('export')
          }}
        >
          <span className="hidden sm:inline">Export pin</span>
          <span className="sm:hidden">Export</span>
        </button>
        <button className="icon-btn ml-0.5" onClick={() => setSettingsOpen(true)} title="AI settings">
          <Settings2 size={16} />
        </button>
      </div>
    </header>
  )
}
