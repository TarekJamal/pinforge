import { useEffect, useState } from 'react'
import { Download, Loader2, Package, Sparkles, X } from 'lucide-react'
import { PRODUCT_TEMPLATES } from '../data/product'
import { downloadVariantZip } from '../lib/batch'
import { useEditor } from '../store/editor'
import { useProduct } from '../store/product'
import { useToast } from '../store/toast'
import { Modal } from './Modal'
import { StudioResults } from './product/StudioResults'
import { StudioSetup } from './product/StudioSetup'

function labelFor(template: string): string {
  return PRODUCT_TEMPLATES.find((item) => item.id === template)?.label ?? 'Product pin'
}

export function ProductStudio() {
  const open = useEditor((s) => s.dialog === 'product')
  const close = () => useEditor.getState().openDialog(null)
  const variants = useProduct((s) => s.variants)
  const generating = useProduct((s) => s.generating)
  const progress = useProduct((s) => s.progress)
  const progressPct = useProduct((s) => s.progressPct)
  const templates = useProduct((s) => s.options.templates)
  const products = useProduct((s) => s.products)
  const generate = useProduct((s) => s.generate)
  const cancel = useProduct((s) => s.cancel)
  const push = useToast((s) => s.push)
  const [zipping, setZipping] = useState(false)
  const [zipNote, setZipNote] = useState('')

  useEffect(() => {
    void useProduct.getState().hydrate()
  }, [])

  const backToSetup = () => {
    useProduct.setState({ variants: [], error: null })
  }

  const downloadAll = async () => {
    if (!variants.length || zipping) return
    setZipping(true)
    setZipNote('')
    try {
      await downloadVariantZip(
        variants.map((variant) => ({
          id: variant.id,
          doc: variant.doc,
          copy: variant.copy,
          label: labelFor(variant.template),
        })),
        (index, total, label) => setZipNote(`Exporting ${index}/${total} · ${label}`),
      )
      push('ZIP downloaded — pins + captions.csv', 'success')
    } catch (error) {
      push(error instanceof Error ? error.message : 'The ZIP could not be created.', 'error')
    } finally {
      setZipping(false)
      setZipNote('')
    }
  }

  const setupFooter = (
    <div className="space-y-2">
      {generating && (
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[10.5px] text-muted">
            <span className="truncate">{progress || 'Working…'}</span>
            <span className="tabular-nums">{Math.round(progressPct)}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-line">
            <div
              className="h-full rounded-full bg-rose transition-all"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 text-[10px] leading-relaxed text-muted">
          {generating
            ? 'Keep this tab open while the free scene is painted.'
            : 'One AI scene is usually 10–30 seconds. Four scenes can take 3–4 minutes.'}
        </p>
        {generating ? (
          <button type="button" className="btn btn-soft" onClick={cancel}>
            <X size={13} /> Cancel
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void generate()}
            disabled={!products.length || !templates.length}
          >
            <Sparkles size={14} />
            Create {templates.length} {templates.length === 1 ? 'pin' : 'pins'}
          </button>
        )}
      </div>
    </div>
  )

  const resultsFooter = (
    <div className="flex flex-wrap items-center gap-2">
      <p className="min-w-0 flex-1 text-[10px] leading-relaxed text-muted">
        {zipNote || 'PNG at 2× + captions CSV. Free, no watermark, no sign-up.'}
      </p>
      <button type="button" className="btn btn-soft" onClick={backToSetup} disabled={zipping}>
        New batch
      </button>
      <button
        type="button"
        className="btn btn-primary"
        onClick={() => void downloadAll()}
        disabled={zipping}
      >
        {zipping ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
        {zipping ? 'Zipping…' : 'Download all (.zip)'}
      </button>
    </div>
  )

  return (
    <Modal
      open={open}
      onClose={close}
      size="2xl"
      title="Product Pin Studio"
      subtitle="Upload products, pick a scene, and get four ready-to-post pins with SEO copy."
      icon={<Package size={17} className="text-rose" />}
      footer={variants.length ? resultsFooter : setupFooter}
    >
      {variants.length ? (
        <StudioResults onDownloadAll={() => void downloadAll()} zipping={zipping} onBack={backToSetup} />
      ) : (
        <StudioSetup />
      )}
    </Modal>
  )
}
