import { useState } from 'react'
import {
  ClipboardCopy,
  Download,
  FolderPlus,
  Loader2,
  PencilLine,
  Pin,
  RefreshCw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { PRODUCT_TEMPLATES } from '../../data/product'
import { exportPin } from '../../lib/export'
import { pinItToPinterest } from '../../lib/pinit'
import { copyText, downloadDataUrl, slugify } from '../../lib/utils'
import type { ProductVariant } from '../../store/product'
import { useProduct } from '../../store/product'
import { useLibrary } from '../../store/library'
import { useToast } from '../../store/toast'
import { PinPreview } from '../PinPreview'

function templateLabel(id: ProductVariant['template']): string {
  return PRODUCT_TEMPLATES.find((template) => template.id === id)?.label ?? 'Product pin'
}

export function StudioResults({
  onDownloadAll,
  zipping,
  onBack,
}: {
  onDownloadAll: () => void
  zipping: boolean
  onBack: () => void
}) {
  const variants = useProduct((s) => s.variants)
  const regenerating = useProduct((s) => s.regenerating)
  const progress = useProduct((s) => s.progress)
  const updateVariantCopy = useProduct((s) => s.updateVariantCopy)
  const useVariant = useProduct((s) => s.useVariant)
  const regenerate = useProduct((s) => s.regenerate)
  const removeVariant = useProduct((s) => s.removeVariant)
  const savePins = useLibrary((s) => s.savePins)
  const push = useToast((s) => s.push)
  const [downloading, setDownloading] = useState<string | null>(null)
  const [pinning, setPinning] = useState<string | null>(null)
  const [savingAll, setSavingAll] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)

  const flash = (id: string) => {
    setCopied(id)
    window.setTimeout(() => setCopied(null), 1500)
  }

  const saveAll = () => {
    if (!variants.length || savingAll) return
    setSavingAll(true)
    try {
      savePins(variants.map((variant) => variant.doc))
      push(`${variants.length} pins saved to My pins`, 'success')
    } finally {
      setSavingAll(false)
    }
  }

  const download = async (variant: ProductVariant) => {
    const node = document.getElementById(`variant-export-${variant.id}`)
    if (!node) {
      push('That preview is not ready yet. Try again in a moment.', 'error')
      return
    }
    setDownloading(variant.id)
    try {
      const dataUrl = await exportPin(node, {
        format: 'png',
        scale: 2,
        width: variant.doc.width,
        height: variant.doc.height,
      })
      downloadDataUrl(
        dataUrl,
        `${slugify(variant.copy.title || 'product-pin')}-${variant.doc.width}x${variant.doc.height}.png`,
      )
      push('Pin downloaded at 2×', 'success')
    } catch (error) {
      push(error instanceof Error ? error.message : 'The export failed.', 'error')
    } finally {
      setDownloading(null)
    }
  }

  const pinIt = async (variant: ProductVariant) => {
    const node = document.getElementById(`variant-export-${variant.id}`)
    if (!node) {
      push('That preview is not ready yet. Try again in a moment.', 'error')
      return
    }
    setPinning(variant.id)
    try {
      const result = await pinItToPinterest(node, variant.doc, variant.copy)
      push(
        result.blocked
          ? `Pin downloaded${result.copied ? ' + caption copied' : ''} — allow pop-ups to open Pinterest`
          : `Pin downloaded${result.copied ? ' + caption copied' : ''} — drop it into the Pinterest tab`,
        'success',
      )
    } catch (error) {
      push(error instanceof Error ? error.message : 'The export failed.', 'error')
    } finally {
      setPinning(null)
    }
  }

  const copyCaption = async (variant: ProductVariant) => {
    if (await copyText([variant.copy.description, variant.copy.hashtags.join(' ')].join('\n\n'))) {
      flash(`caption-${variant.id}`)
      push('Caption + hashtags copied', 'success')
    }
  }

  const copyTags = async (variant: ProductVariant) => {
    if (await copyText(variant.copy.hashtags.join(' '))) {
      flash(`tags-${variant.id}`)
      push('Hashtags copied', 'success')
    }
  }

  return (
    <div className="p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div>
          <h3 className="text-[14px] font-bold tracking-tight">
            {variants.length} product {variants.length === 1 ? 'pin' : 'pins'} ready
          </h3>
          <p className="text-[11px] text-muted">
            Edit the SEO copy per pin, save the batch to My pins, or add your favourite to the editor.
          </p>
        </div>
        <div className="ml-auto flex flex-wrap gap-1.5">
          <button type="button" className="btn btn-soft btn-sm" onClick={onBack}>
            <PencilLine size={12} /> Edit photos
          </button>
          <button
            type="button"
            className="btn btn-soft btn-sm"
            onClick={saveAll}
            disabled={savingAll || !variants.length}
          >
            {savingAll ? <Loader2 size={12} className="spin" /> : <FolderPlus size={12} />}
            Save to My pins
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onDownloadAll}
            disabled={zipping}
          >
            {zipping ? <Loader2 size={12} className="spin" /> : <Download size={12} />}
            {zipping ? 'Zipping…' : 'Download all (.zip)'}
          </button>
        </div>
      </div>

      {progress && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-paper px-2.5 py-1.5 text-[10.5px] text-muted">
          <Loader2 size={11} className="spin" /> {progress}
        </div>
      )}

      {variants.some((variant) => !variant.usedAi) && (
        <div className="mb-3 rounded-lg border border-line-strong bg-paper px-3 py-2 text-[10.5px] leading-relaxed text-muted">
          <span className="font-semibold text-ink">
            {variants.every((variant) => !variant.usedAi)
              ? 'Studio gradients, not AI scenes.'
              : 'Some scenes stayed as gradients.'}
          </span>{' '}
          The free image service is cooling down (it allows about one image every 45 seconds, and
          anonymous traffic is shared). Your pins are still ready to download — press{' '}
          <span className="font-semibold text-ink">Regenerate</span> on any card to try AI again.
        </div>
      )}

      <div className="grid gap-3 xl:grid-cols-2">
        {variants.map((variant, index) => {
          const busyDownload = downloading === variant.id
          const busyPin = pinning === variant.id
          const busyRegenerate = regenerating === variant.id
          return (
            <article
              key={variant.id}
              className="flex flex-col gap-3 rounded-xl border border-line bg-white p-2.5 sm:flex-row"
            >
              <div className="flex flex-none flex-col gap-1.5 sm:w-[176px]">
                <div className="overflow-hidden rounded-lg border border-line bg-paper">
                  <PinPreview
                    background={variant.doc.background}
                    elements={variant.doc.elements}
                    width={variant.doc.width}
                    height={variant.doc.height}
                    exportId={`variant-export-${variant.id}`}
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="rounded-full bg-paper px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-muted">
                    {templateLabel(variant.template)}
                  </span>
                  <span
                    className={
                      'rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide ' +
                      (variant.usedAi ? 'bg-lime text-ink' : 'bg-paper-deep text-muted')
                    }
                    title={variant.note}
                  >
                    {variant.usedAi ? 'AI scene' : 'Gradient'}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeVariant(variant.id)}
                    className="ml-auto text-muted hover:text-rose"
                    title="Remove this pin"
                  >
                    <Trash2 size={11} />
                  </button>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <label className="block">
                  <span className="label">Pin title</span>
                  <input
                    className="input h-8 text-[11.5px] font-semibold"
                    value={variant.copy.title}
                    onChange={(event) =>
                      updateVariantCopy(variant.id, { title: event.target.value })
                    }
                  />
                </label>
                <label className="block">
                  <span className="label">Pin description</span>
                  <textarea
                    className="input min-h-[58px] resize-y py-1.5 text-[10.5px] leading-relaxed"
                    value={variant.copy.description}
                    onChange={(event) =>
                      updateVariantCopy(variant.id, { description: event.target.value })
                    }
                  />
                </label>
                <label className="block">
                  <span className="label">Hashtags</span>
                  <input
                    className="input h-8 text-[10.5px]"
                    value={variant.copy.hashtags.join(' ')}
                    onChange={(event) =>
                      updateVariantCopy(variant.id, {
                        hashtags: event.target.value
                          .split(/\s+/)
                          .map((tag) => tag.trim())
                          .filter(Boolean)
                          .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
                          .slice(0, 10),
                      })
                    }
                  />
                </label>

                <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => useVariant(variant.id)}
                  >
                    <Sparkles size={11} /> Use this pin
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => void download(variant)}
                    disabled={busyDownload}
                    title="Download PNG at 2×"
                  >
                    {busyDownload ? <Loader2 size={11} className="spin" /> : <Download size={11} />}
                    PNG
                  </button>
                  <button
                    type="button"
                    className="btn btn-soft btn-sm"
                    onClick={() => void pinIt(variant)}
                    disabled={busyPin}
                    title="Download the PNG, copy the caption and open Pinterest"
                  >
                    {busyPin ? <Loader2 size={11} className="spin" /> : <Pin size={11} />}
                    Pin it
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void regenerate(variant.id)}
                    disabled={busyRegenerate || Boolean(regenerating)}
                    title="New scene and copy"
                  >
                    {busyRegenerate ? (
                      <Loader2 size={11} className="spin" />
                    ) : (
                      <RefreshCw size={11} />
                    )}
                    Regenerate
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => void copyCaption(variant)}
                    title="Copy description + hashtags"
                  >
                    <ClipboardCopy size={11} />
                    {copied === `caption-${variant.id}` ? 'Copied' : 'Caption'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm !px-2"
                    onClick={() => void copyTags(variant)}
                    title="Copy hashtags only"
                  >
                    {copied === `tags-${variant.id}` ? 'Copied' : '#Tags'}
                  </button>
                  <span className="ml-auto text-[9px] tabular-nums text-muted">
                    {variant.copy.description.length}/300
                  </span>
                </div>
              </div>
              <span className="hidden text-[9px] font-semibold tabular-nums text-muted xl:block">
                {String(index + 1).padStart(2, '0')}
              </span>
            </article>
          )
        })}
      </div>

      <p className="mt-4 text-[10px] leading-relaxed text-muted">
        “Use this pin” opens a fully editable copy. Downloads are PNG at 2× (for a 1000 × 1500 pin
        that is 2000 × 3000 px). <span className="font-semibold text-ink">Pin it</span> downloads the
        PNG, copies the caption and opens Pinterest&apos;s pin builder with the description filled.
        Captions CSV is included in the ZIP.
      </p>
    </div>
  )
}
