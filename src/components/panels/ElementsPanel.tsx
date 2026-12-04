import { memo, useRef, useState } from 'react'
import {
  Circle,
  ImagePlus,
  Minus,
  Shapes,
  Square,
  Star,
  Upload,
  X,
} from 'lucide-react'
import { SHAPES, STICKERS } from '../../data/presets'
import { makeImage, makeShape, makeSticker } from '../../lib/doc'
import { fileToImage } from '../../lib/image'
import { uid } from '../../lib/utils'
import { useEditor } from '../../store/editor'
import { useToast } from '../../store/toast'
import { useUploads } from '../../store/uploads'

const SHAPE_ICON = {
  rect: Square,
  ellipse: Circle,
  line: Minus,
  star: Star,
} as const

export const ElementsPanel = memo(function ElementsPanel() {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const push = useToast((s) => s.push)
  const images = useUploads((s) => s.images)

  const addFiles = async (files: File[] | FileList) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/')).slice(0, 6)
    if (list.length === 0) {
      push('Choose an image file to upload', 'error')
      return
    }
    setBusy(true)
    try {
      for (const file of list) {
        const processed = await fileToImage(file)
        useUploads.getState().add({ id: uid('up'), ...processed })
        const store = useEditor.getState()
        store.addElement(makeImage(store.doc, processed.src, processed.width, processed.height))
      }
      push(list.length > 1 ? `${list.length} images added` : 'Image added — drag to place it', 'success')
    } catch (err) {
      push(err instanceof Error ? err.message : 'Could not process that image.', 'error')
    } finally {
      setBusy(false)
    }
  }

  const addImageElement = (src: string, width: number, height: number) => {
    const store = useEditor.getState()
    store.addElement(makeImage(store.doc, src, width, height))
    push('Image added to the canvas', 'success')
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-lime-soft text-[#6b7a17]">
            <Shapes size={15} />
          </span>
          <h2 className="text-[15px] font-bold tracking-tight">Elements</h2>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          Shapes, images and little accents to finish the pin.
        </p>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-6">
        <p className="section-title pt-4 pb-2">Shapes</p>
        <div className="grid grid-cols-4 gap-2">
          {SHAPES.map((shape) => {
            const Icon = SHAPE_ICON[shape.id]
            return (
              <button
                key={shape.id}
                title={shape.label}
                onClick={() => {
                  useEditor.getState().addElement(makeShape(useEditor.getState().doc, shape.id))
                  push(`${shape.label} added`, 'success')
                }}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-line bg-white py-3 text-muted transition-all hover:border-ink hover:text-ink hover:shadow-[0_5px_16px_-10px_rgba(27,23,35,.5)]"
              >
                <Icon size={19} strokeWidth={1.8} />
                <span className="text-[9.5px] font-semibold">{shape.label}</span>
              </button>
            )
          })}
        </div>

        <p className="section-title pt-5 pb-2">Images</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files)
            e.target.value = ''
          }}
        />
        <button
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            if (e.dataTransfer.files) void addFiles(e.dataTransfer.files)
          }}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-white/70 px-4 py-6 text-center transition-colors hover:border-ink hover:bg-white disabled:opacity-60"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-paper text-ink">
            {busy ? <span className="spin h-4 w-4 rounded-full border-2 border-line border-t-ink" /> : <Upload size={16} />}
          </span>
          <span className="text-[12px] font-semibold">{busy ? 'Processing…' : 'Upload an image'}</span>
          <span className="text-[10.5px] text-muted">JPG, PNG or WEBP · drag & drop works</span>
        </button>

        {images.length > 0 && (
          <>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {images.map((img) => (
                <div key={img.id} className="group relative">
                  <button
                    onClick={() => addImageElement(img.src, img.width, img.height)}
                    className="block aspect-square w-full overflow-hidden rounded-lg border border-line bg-paper transition-colors hover:border-ink"
                    title="Add to canvas"
                  >
                    <img src={img.src} alt="" className="h-full w-full object-cover" />
                  </button>
                  <button
                    className="absolute -top-1.5 -right-1.5 hidden h-5 w-5 place-items-center rounded-full border border-line bg-white text-muted shadow-sm group-hover:grid hover:text-rose"
                    onClick={() => useUploads.getState().remove(img.id)}
                    title="Remove from uploads"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1 text-[10px] text-muted">
              <ImagePlus size={11} /> Click an upload to add it again
            </p>
          </>
        )}

        <p className="section-title pt-5 pb-2">Stickers & accents</p>
        <div className="grid grid-cols-8 gap-1 rounded-xl border border-line bg-white p-2">
          {STICKERS.map((emoji) => (
            <button
              key={emoji}
              title={`Add ${emoji}`}
              onClick={() => {
                useEditor.getState().addElement(makeSticker(useEditor.getState().doc, emoji))
                push('Sticker added', 'success')
              }}
              className="grid aspect-square place-items-center rounded-lg text-[18px] transition-colors hover:bg-paper"
            >
              {emoji}
            </button>
          ))}
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Photos stay in your browser. Nothing is uploaded to a server.
        </p>
      </div>
    </div>
  )
})
