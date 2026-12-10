import { useEffect, useState } from 'react'
import { Check, ClipboardCopy, Download, FileImage, Loader2, Pin, Sparkles } from 'lucide-react'
import type { PinCopy } from '../types'
import { useEditor } from '../store/editor'
import { useToast } from '../store/toast'
import { exportPin } from '../lib/export'
import { pinItToPinterest } from '../lib/pinit'
import { copyText, downloadDataUrl, slugify } from '../lib/utils'
import { Modal } from './Modal'
import { PinPreview } from './PinPreview'
import { Segmented } from './controls'

export function ExportDialog() {
  const doc = useEditor((s) => s.doc)
  const open = useEditor((s) => s.dialog === 'export')
  const openDialog = useEditor((s) => s.openDialog)
  const setCaption = useEditor((s) => s.setCaption)
  const push = useToast((s) => s.push)
  const [format, setFormat] = useState<'png' | 'jpeg'>('png')
  const [scale, setScale] = useState<1 | 2>(2)
  const [busy, setBusy] = useState(false)
  const [pinning, setPinning] = useState(false)
  const [blockedUrl, setBlockedUrl] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [description, setDescription] = useState(doc.caption?.description ?? '')
  const [hashtags, setHashtags] = useState(doc.caption?.hashtags.join(' ') ?? '')

  useEffect(() => {
    if (!open) return
    setDescription(doc.caption?.description ?? '')
    setHashtags(doc.caption?.hashtags.join(' ') ?? '')
    setBlockedUrl('')
    setError('')
  }, [open, doc.caption])

  const close = () => openDialog(null)
  const filename = `${slugify(doc.name)}-${doc.width}x${doc.height}.${format === 'png' ? 'png' : 'jpg'}`
  const outWidth = doc.width * scale
  const outHeight = doc.height * scale

  const toCopy = (): PinCopy => {
    const tags = hashtags
      .split(/[\s,]+/)
      .map((tag) => tag.trim())
      .filter(Boolean)
      .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
    const base =
      doc.caption ?? {
        kicker: '',
        title: doc.name,
        subtitle: '',
        cta: '',
        description: '',
        hashtags: [],
      }
    return { ...base, description: description.trim(), hashtags: tags }
  }

  const saveCaption = () => {
    const copy = toCopy()
    if (!copy.description && copy.hashtags.length === 0) return
    setCaption(copy)
    push('Caption saved with this design', 'success')
  }

  const copyCaption = async () => {
    const text = [description.trim(), hashtags.trim()].filter(Boolean).join('\n\n')
    if (!text) {
      push('Add a caption or generate one in the AI studio first', 'error')
      return
    }
    if (await copyText(text)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
      push('Caption + hashtags copied', 'success')
    }
  }

  const download = async () => {
    const node = document.getElementById('pin-export-node')
    if (!node) {
      setError('The canvas is not ready yet. Close this dialog and try again.')
      return
    }
    setBusy(true)
    setError('')
    try {
      useEditor.getState().setEditing(null)
      await new Promise((resolve) => setTimeout(resolve, 80))
      const dataUrl = await exportPin(node, {
        format,
        scale,
        width: doc.width,
        height: doc.height,
      })
      downloadDataUrl(dataUrl, filename)
      push('Pin downloaded — go stop some scrolls', 'success')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Export failed.'
      setError(
        `${message} If this keeps happening, try the 1× size or switch to JPG, and make sure external images have loaded.`,
      )
    } finally {
      setBusy(false)
    }
  }

  const pinIt = async () => {
    const node = document.getElementById('pin-export-node')
    if (!node) {
      setError('The canvas is not ready yet. Close this dialog and try again.')
      return
    }
    const copy = toCopy()
    if (copy.description || copy.hashtags.length) setCaption(copy)
    setPinning(true)
    setError('')
    try {
      useEditor.getState().setEditing(null)
      await new Promise((resolve) => setTimeout(resolve, 80))
      const result = await pinItToPinterest(node, { ...doc, caption: copy }, copy)
      setBlockedUrl(result.blocked ? result.url : '')
      push(
        result.blocked
          ? `Pin downloaded${result.copied ? ' + caption copied' : ''} — allow pop-ups, then open Pinterest below`
          : `Pin downloaded at 2×${result.copied ? ' + caption copied' : ''} — drop the PNG into the Pinterest tab`,
        'success',
      )
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Export failed.'
      setError(
        `${message} The Pinterest tab is still open — upload the PNG there once the export works.`,
      )
    } finally {
      setPinning(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Export your pin"
      subtitle={`${doc.width} × ${doc.height}px · Pinterest-ready`}
      icon={<FileImage size={17} />}
      size="lg"
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="hidden text-[10.5px] text-muted sm:block">
            {format.toUpperCase()} · {outWidth} × {outHeight}px
          </span>
          <div className="flex flex-1 flex-wrap justify-end gap-2">
            <button className="btn btn-soft" onClick={close}>
              Cancel
            </button>
            <button
              className="btn btn-soft"
              onClick={() => void download()}
              disabled={busy || pinning}
            >
              {busy ? <Loader2 size={15} className="spin" /> : <Download size={15} />}
              {busy ? 'Rendering…' : 'Download pin'}
            </button>
            <button
              className="btn btn-primary"
              onClick={() => void pinIt()}
              disabled={busy || pinning}
              title="Save the caption, copy it, download the PNG, and open Pinterest's pin builder"
            >
              {pinning ? <Loader2 size={15} className="spin" /> : <Pin size={15} />}
              {pinning ? 'Preparing…' : 'Pin it'}
            </button>
          </div>
        </div>
      }
    >
      <div className="grid gap-5 px-5 py-5 md:grid-cols-[190px_1fr]">
        <div>
          <div className="mx-auto w-full max-w-[190px]">
            <PinPreview
              background={doc.background}
              elements={doc.elements}
              width={doc.width}
              height={doc.height}
              className="rounded-lg border border-line shadow-[0_16px_40px_-22px_rgba(27,23,35,.5)]"
            />
          </div>
          <p className="mt-2 text-center text-[10px] font-medium text-muted">
            {doc.elements.length} layer{doc.elements.length === 1 ? '' : 's'} · {doc.width}×{doc.height}
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <span className="label">Format</span>
            <Segmented
              value={format}
              onChange={setFormat}
              options={[
                { value: 'png', label: 'PNG · crisp' },
                { value: 'jpeg', label: 'JPG · smaller' },
              ]}
            />
          </div>
          <div>
            <span className="label">Quality</span>
            <Segmented
              value={String(scale) as '1' | '2'}
              onChange={(value) => setScale(value === '2' ? 2 : 1)}
              options={[
                { value: '1', label: '1× standard' },
                { value: '2', label: '2× retina' },
              ]}
            />
            <p className="hint mt-1.5">
              2× exports at {doc.width * 2} × {doc.height * 2}px — the sharpest option for Pinterest.
            </p>
          </div>

          <div className="rounded-xl border border-line bg-paper/50 p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11.5px] font-bold">Pin caption</p>
              <button
                className="flex items-center gap-1 text-[10.5px] font-semibold text-ink underline decoration-line-strong underline-offset-2"
                onClick={() => useEditor.getState().setCopyDialogOpen(true)}
              >
                <Sparkles size={11} className="text-violet" /> Generate
              </button>
            </div>
            <textarea
              className="input mt-2 text-[11.5px]"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste or write the Pinterest description — keywords first, then the promise."
            />
            <input
              className="input mt-2 text-[11px]"
              value={hashtags}
              onChange={(e) => setHashtags(e.target.value)}
              placeholder="#hashtags #go #here"
            />
            <div className="mt-2 flex gap-2">
              <button className="btn btn-soft btn-sm flex-1" onClick={saveCaption}>
                Save caption
              </button>
              <button className="btn btn-soft btn-sm flex-1" onClick={() => void copyCaption()}>
                {copied ? <Check size={12} /> : <ClipboardCopy size={12} />}
                Copy
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-line-strong bg-paper/40 px-3 py-2">
            <p className="text-[10.5px] leading-relaxed text-muted">
              <span className="font-bold text-ink">Pin it</span> saves this caption, copies it,
              downloads the PNG at 2× and opens Pinterest&apos;s pin builder. Drop the downloaded
              file into that tab — the description is already filled in.
            </p>
            {blockedUrl && (
              <a
                href={blockedUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-[10.5px] font-bold text-rose underline underline-offset-2"
              >
                Your browser blocked the tab — open Pinterest manually
              </a>
            )}
          </div>

          <p className="text-[10.5px] leading-relaxed text-muted">
            File: <span className="font-mono text-ink-soft">{filename}</span>
          </p>
          {error && (
            <p className="rounded-lg border border-rose/25 bg-rose-soft px-3 py-2 text-[11px] leading-relaxed text-[#8f1734]">
              {error}
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
