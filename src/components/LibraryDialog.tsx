import { useEffect, useState } from 'react'
import { Copy, FolderOpen, Loader2, Save, Trash2 } from 'lucide-react'
import { useEditor } from '../store/editor'
import { useLibrary, type SavedPin } from '../store/library'
import { useToast } from '../store/toast'
import { Modal } from './Modal'
import { PinPreview } from './PinPreview'

function savedLabel(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function LibraryDialog() {
  const open = useEditor((s) => s.dialog === 'library')
  const openDialog = useEditor((s) => s.openDialog)
  const doc = useEditor((s) => s.doc)
  const pins = useLibrary((s) => s.pins)
  const hydrated = useLibrary((s) => s.hydrated)
  const hydrate = useLibrary((s) => s.hydrate)
  const savePin = useLibrary((s) => s.savePin)
  const deletePin = useLibrary((s) => s.deletePin)
  const duplicatePin = useLibrary((s) => s.duplicatePin)
  const push = useToast((s) => s.push)
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  useEffect(() => {
    if (open) void hydrate()
  }, [open, hydrate])

  const close = () => openDialog(null)
  const isCurrentSaved = pins.some((pin) => pin.id === doc.id)

  const saveCurrent = () => {
    if (saving) return
    setSaving(true)
    try {
      savePin(doc)
      push(
        isCurrentSaved
          ? `Updated “${doc.name.trim() || 'Untitled pin'}” in My pins`
          : `Saved “${doc.name.trim() || 'Untitled pin'}” to My pins`,
        'success',
      )
    } finally {
      setSaving(false)
    }
  }

  const openPin = (pin: SavedPin) => {
    const state = useEditor.getState()
    state.pushHistory()
    state.setDoc({ ...structuredClone(pin.doc), updatedAt: Date.now() })
    close()
    push(`Opened “${pin.name}”`, 'success')
  }

  const duplicate = (pin: SavedPin) => {
    const copy = duplicatePin(pin.id)
    if (copy) push(`Duplicated as “${copy.name}”`, 'success')
  }

  const remove = (pin: SavedPin) => {
    deletePin(pin.id)
    setConfirmId(null)
    push(`Deleted “${pin.name}”`, 'success')
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="My pins"
      subtitle="Every saved design stays in this browser. Open one anytime, duplicate it, or start a new variation."
      icon={<FolderOpen size={17} />}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10.5px] text-muted">
            {pins.length} saved pin{pins.length === 1 ? '' : 's'} · stored locally in this browser
          </span>
          <div className="flex flex-1 justify-end gap-2">
            <button className="btn btn-soft" onClick={close}>
              Close
            </button>
            {pins.length > 0 && (
              <button className="btn btn-primary" onClick={saveCurrent} disabled={saving}>
                {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                {saving ? 'Saving…' : isCurrentSaved ? 'Update saved pin' : 'Save current pin'}
              </button>
            )}
          </div>
        </div>
      }
    >
      <div className="px-5 py-5">
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-line bg-paper/60 p-3">
          <Save size={14} className="mt-0.5 flex-none text-rose" />
          <p className="text-[11.5px] leading-relaxed text-muted">
            <span className="font-semibold text-ink">Save the design you are working on</span> with
            the button below. Clearing your browser site data removes this library — download the
            PNG from <span className="font-semibold text-ink">Export pin</span> for a permanent copy.
          </p>
        </div>

        {!hydrated ? (
          <div className="grid place-items-center rounded-xl border border-line bg-paper/40 py-16">
            <Loader2 size={20} className="spin text-muted" />
          </div>
        ) : pins.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line bg-paper/40 px-6 py-14 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-rose shadow-sm">
              <FolderOpen size={22} />
            </span>
            <p className="mt-3 text-[14px] font-bold">No saved pins yet</p>
            <p className="mt-1 max-w-sm text-[11.5px] leading-relaxed text-muted">
              Save this design first, then open it again after a refresh, duplicate it for a new
              angle, or keep a whole batch of pins here.
            </p>
            <button className="btn btn-primary mt-4" onClick={saveCurrent} disabled={saving}>
              {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
              Save current pin
            </button>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pins.map((pin) => (
              <div
                key={pin.id}
                className="group relative overflow-hidden rounded-xl border border-line bg-white transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-ink hover:shadow-[0_10px_26px_-16px_rgba(27,23,35,.45)]"
              >
                <button
                  className="block w-full text-left"
                  onClick={() => openPin(pin)}
                  title={`Open ${pin.name}`}
                >
                  <PinPreview
                    background={pin.doc.background}
                    elements={pin.doc.elements}
                    width={pin.doc.width}
                    height={pin.doc.height}
                  />
                  <span className="block px-2.5 pt-2 pb-2.5">
                    <span className="block truncate text-[12px] font-semibold">{pin.name}</span>
                    <span className="mt-0.5 block text-[10px] text-muted">
                      {pin.doc.width} × {pin.doc.height} · {savedLabel(pin.savedAt)}
                      {pin.id === doc.id ? ' · open now' : ''}
                    </span>
                  </span>
                </button>

                <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                  <button
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-muted shadow-sm transition-colors hover:text-ink"
                    title="Duplicate pin"
                    onClick={(e) => {
                      e.stopPropagation()
                      duplicate(pin)
                    }}
                  >
                    <Copy size={13} />
                  </button>
                  <button
                    className="grid h-7 w-7 place-items-center rounded-lg bg-white/95 text-muted shadow-sm transition-colors hover:text-rose"
                    title="Delete pin"
                    onClick={(e) => {
                      e.stopPropagation()
                      setConfirmId(pin.id)
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>

                {confirmId === pin.id && (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-ink/75 p-3 text-center backdrop-blur-[2px]">
                    <p className="text-[11px] font-semibold text-white">Delete “{pin.name}”?</p>
                    <div className="flex gap-1.5">
                      <button
                        className="rounded-md bg-rose px-2.5 py-1 text-[10px] font-bold text-white"
                        onClick={() => remove(pin)}
                      >
                        Delete
                      </button>
                      <button
                        className="rounded-md bg-white px-2.5 py-1 text-[10px] font-bold text-ink"
                        onClick={() => setConfirmId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  )
}
