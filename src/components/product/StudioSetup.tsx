import { useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  ImagePlus,
  Loader2,
  RefreshCw,
  Scissors,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import {
  PRODUCT_LOOKS,
  PRODUCT_RATIOS,
  PRODUCT_SCENES,
  PRODUCT_TEMPLATES,
  lookById,
  sceneById,
} from '../../data/product'
import { useProduct } from '../../store/product'
import { cn } from '../../lib/utils'
import { Segmented, SliderField } from '../controls'
import { BrandKitFields } from './BrandKitFields'

function Step({
  number,
  title,
  hint,
  action,
  children,
}: {
  number: number
  title: string
  hint?: string
  action?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <div className="mb-3 flex items-start gap-2.5">
        <span className="grid h-6 w-6 flex-none place-items-center rounded-full bg-ink text-[11px] font-bold text-cream">
          {number}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-bold tracking-tight">{title}</h3>
          {hint && <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{hint}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function StudioSetup() {
  const products = useProduct((s) => s.products)
  const model = useProduct((s) => s.model)
  const options = useProduct((s) => s.options)
  const busy = useProduct((s) => s.busy)
  const error = useProduct((s) => s.error)
  const addProducts = useProduct((s) => s.addProducts)
  const setModel = useProduct((s) => s.setModel)
  const recut = useProduct((s) => s.recut)
  const toggleCutout = useProduct((s) => s.toggleCutout)
  const updateAsset = useProduct((s) => s.updateAsset)
  const removeAsset = useProduct((s) => s.removeAsset)
  const setOption = useProduct((s) => s.setOption)
  const toggleTemplate = useProduct((s) => s.toggleTemplate)

  const productInput = useRef<HTMLInputElement>(null)
  const modelInput = useRef<HTMLInputElement>(null)
  const [showBrand, setShowBrand] = useState(false)

  const look = lookById(options.lookId)
  const scene = sceneById(options.sceneId)
  const selected = options.templates

  const clearPhotos = () => {
    for (const product of products) removeAsset(product.id)
    if (model) removeAsset(model.id)
  }

  return (
    <div className="space-y-4 p-4 sm:p-5">
      {error && (
        <div className="rounded-xl border border-rose/30 bg-rose-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-rose-deep">
          {error}
        </div>
      )}

      <Step
        number={1}
        title="Product photos"
        hint="1–5 photos. Plain white backgrounds cut out best — the rest stay as framed photos."
        action={
          <span className="rounded-full bg-paper px-2 py-1 text-[10px] font-semibold tabular-nums text-muted">
            {products.length}/5
          </span>
        }
      >
        <input
          ref={productInput}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(event) => {
            if (event.target.files?.length) void addProducts(event.target.files)
            event.target.value = ''
          }}
        />
        <input
          ref={modelInput}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(event) => {
            void setModel(event.target.files?.[0] ?? null)
            event.target.value = ''
          }}
        />

        {products.length === 0 ? (
          <button
            type="button"
            onClick={() => productInput.current?.click()}
            disabled={busy}
            className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-line-strong bg-paper/50 py-6 text-muted transition-colors hover:border-rose hover:bg-rose-soft/40 hover:text-ink"
          >
            {busy ? <Loader2 size={22} className="spin" /> : <ImagePlus size={22} />}
            <span className="text-[12px] font-semibold text-ink">Upload product photos</span>
            <span className="text-[10.5px]">JPG, PNG or WEBP · up to 5</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {products.map((product) => (
              <div
                key={product.id}
                className="group overflow-hidden rounded-xl border border-line bg-white"
              >
                <div className="cutout-checker relative h-[92px]">
                  <img
                    src={product.useCutout && product.cutoutSrc ? product.cutoutSrc : product.src}
                    alt={product.name}
                    className="h-full w-full object-contain p-1"
                  />
                  <button
                    type="button"
                    onClick={() => removeAsset(product.id)}
                    title="Remove photo"
                    className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/90 text-muted opacity-0 shadow-sm transition-opacity hover:text-rose group-hover:opacity-100"
                  >
                    <X size={11} />
                  </button>
                  <span
                    className={cn(
                      'absolute bottom-1 left-1 rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide',
                      product.useCutout
                        ? 'bg-lime text-ink'
                        : 'bg-ink/70 text-cream',
                    )}
                  >
                    {product.useCutout ? 'Cut out' : 'Original'}
                  </span>
                </div>
                <div className="space-y-1 border-t border-line p-1.5">
                  <input
                    className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-[10.5px] font-medium outline-none hover:border-line focus:border-line"
                    value={product.name}
                    placeholder="Product name"
                    onChange={(event) => updateAsset(product.id, { name: event.target.value })}
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn btn-soft btn-sm h-6 !px-1.5 text-[9.5px]"
                      onClick={() => void toggleCutout(product.id)}
                      disabled={busy}
                      title="Toggle cutout / original"
                    >
                      <Scissors size={10} />
                      {product.useCutout ? 'Original' : 'Cut out'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm h-6 !px-1.5"
                      onClick={() => void recut(product.id)}
                      disabled={busy}
                      title="Re-cut with the current threshold"
                    >
                      <RefreshCw size={10} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {products.length < 5 && (
              <button
                type="button"
                onClick={() => productInput.current?.click()}
                disabled={busy}
                className="flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-line-strong text-muted hover:border-rose hover:text-ink"
              >
                <ImagePlus size={18} />
                <span className="text-[10px] font-semibold">Add more</span>
              </button>
            )}
          </div>
        )}

        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto] sm:items-end">
          <SliderField
            label="Cutout threshold"
            value={options.tolerance}
            min={10}
            max={60}
            onChange={(tolerance) => setOption({ tolerance })}
            format={(value) => String(Math.round(value))}
          />
          <button
            type="button"
            className="btn btn-soft btn-sm mb-0.5"
            onClick={clearPhotos}
            disabled={busy || (!products.length && !model)}
          >
            <Trash2 size={12} /> Clear photos
          </button>
        </div>
        <p className="hint mt-1.5">
          Higher threshold removes more background, but can eat light edges. Re-cut a photo after
          changing it.
        </p>
      </Step>

      <Step
        number={2}
        title="Model photo (optional)"
        hint="Add a person for the Model + product layout. Plain backgrounds cut out best."
        action={
          model ? (
            <button
              type="button"
              className="text-[10px] font-semibold text-muted hover:text-rose"
              onClick={() => removeAsset(model.id)}
            >
              Remove
            </button>
          ) : undefined
        }
      >
        {model ? (
          <div className="flex items-center gap-3">
            <div className="cutout-checker h-16 w-16 flex-none overflow-hidden rounded-xl border border-line">
              <img
                src={model.useCutout && model.cutoutSrc ? model.cutoutSrc : model.src}
                alt={model.name}
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <input
                className="input h-8 text-[11.5px]"
                value={model.name}
                onChange={(event) => updateAsset(model.id, { name: event.target.value })}
              />
              <div className="mt-1.5 flex gap-1.5">
                <button
                  type="button"
                  className="btn btn-soft btn-sm h-7"
                  onClick={() => void toggleCutout(model.id)}
                  disabled={busy}
                >
                  <Scissors size={11} />
                  {model.useCutout ? 'Use original' : 'Cut out'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm h-7"
                  onClick={() => void recut(model.id)}
                  disabled={busy}
                >
                  <RefreshCw size={11} /> Re-cut
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => modelInput.current?.click()}
            disabled={busy}
            className="flex w-full items-center gap-3 rounded-xl border border-dashed border-line-strong bg-paper/50 px-3 py-3 text-left text-muted transition-colors hover:border-rose hover:text-ink"
          >
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-ink-soft">
              <UserRound size={17} />
            </span>
            <span>
              <span className="block text-[12px] font-semibold text-ink">Add a model photo</span>
              <span className="text-[10.5px]">Optional · makes the lifestyle layout available</span>
            </span>
          </button>
        )}
      </Step>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
        <Step number={3} title="Look and format" hint="Ratio, colour story and the layouts in this batch.">
          <div className="space-y-3">
            <div>
              <span className="label">Aspect ratio</span>
              <Segmented
                value={options.ratioId}
                options={PRODUCT_RATIOS.map((ratio) => ({
                  value: ratio.id,
                  label: ratio.label,
                  title: `${ratio.width} × ${ratio.height}`,
                }))}
                onChange={(ratioId) => setOption({ ratioId })}
              />
            </div>
            <div>
              <span className="label">Style look</span>
              <div className="grid grid-cols-5 gap-1.5">
                {PRODUCT_LOOKS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setOption({ lookId: item.id })}
                    className={cn(
                      'group overflow-hidden rounded-lg border text-left transition-all',
                      options.lookId === item.id
                        ? 'border-ink ring-1 ring-ink'
                        : 'border-line hover:border-line-strong',
                    )}
                  >
                    <span
                      className="block h-8 w-full"
                      style={{ background: `linear-gradient(135deg, ${item.gradient[0]}, ${item.gradient[1]})` }}
                    />
                    <span className="flex items-center gap-1 px-1 py-1">
                      <span className="h-2 w-2 flex-none rounded-full" style={{ background: item.accent }} />
                      <span className="truncate text-[8.5px] font-semibold">{item.label}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="label mb-0">Layouts in this batch</span>
                <span className="text-[10px] text-muted">{selected.length}/4</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRODUCT_TEMPLATES.map((template) => {
                  const active = selected.includes(template.id)
                  const disabled = template.id === 'model' && !model
                  return (
                    <button
                      key={template.id}
                      type="button"
                      title={disabled ? 'Add a model photo first' : template.hint}
                      disabled={disabled}
                      onClick={() => toggleTemplate(template.id)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-semibold transition-colors',
                        active
                          ? 'border-ink bg-ink text-cream'
                          : 'border-line bg-white text-ink-soft hover:border-ink',
                        disabled && 'cursor-not-allowed opacity-35',
                      )}
                    >
                      {active && <Check size={9} strokeWidth={3} />}
                      {template.label}
                    </button>
                  )
                })}
              </div>
            </div>
            <label className="block">
              <span className="label">Target keywords (optional)</span>
              <input
                className="input h-9 text-[12px]"
                value={options.keywords}
                placeholder="e.g. school backpack, back to school, kids"
                onChange={(event) => setOption({ keywords: event.target.value })}
              />
              <span className="hint mt-1 block">Used in titles, descriptions and hashtags.</span>
            </label>
            <div>
              <button
                type="button"
                onClick={() => setShowBrand((open) => !open)}
                className="flex w-full items-center justify-between rounded-lg border border-line bg-paper/60 px-2.5 py-2 text-[11.5px] font-semibold"
              >
                <span className="flex items-center gap-1.5">
                  Brand kit
                  <span className="rounded-full bg-white px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wide text-muted">
                    optional
                  </span>
                </span>
                <ChevronDown
                  size={13}
                  className={cn('transition-transform', showBrand && 'rotate-180')}
                />
              </button>
              {showBrand && (
                <div className="mt-2 rounded-xl border border-line bg-paper/40 p-3">
                  <BrandKitFields />
                </div>
              )}
            </div>
          </div>
        </Step>

        <Step
          number={4}
          title="Scene"
          hint="AI paints an empty set, then your cutouts are composed on top."
        >
          <div>
            <span className="label">Choose a scene</span>
            <div className="grid grid-cols-3 gap-1.5">
              {PRODUCT_SCENES.map((item) => {
                const active = item.id === options.sceneId
                return (
                  <button
                    key={item.id}
                    type="button"
                    title={item.label}
                    onClick={() => setOption({ sceneId: item.id })}
                    className={cn(
                      'relative aspect-[4/3] overflow-hidden rounded-lg border-2 transition-all',
                      active ? 'border-ink' : 'border-transparent hover:border-white',
                    )}
                    style={{
                      background: `linear-gradient(135deg, ${item.colors[0]}, ${item.colors[1]})`,
                    }}
                  >
                    <span className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/10" />
                    <span className="absolute left-1.5 top-1 text-[15px] drop-shadow">{item.emoji}</span>
                    <span className="absolute inset-x-0 bottom-0 truncate px-1.5 py-1 text-left text-[8.5px] font-semibold text-white">
                      {item.label}
                    </span>
                    {active && (
                      <span className="absolute right-1 top-1 grid h-4 w-4 place-items-center rounded-full bg-white text-ink">
                        <Check size={9} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              Selected: <span className="font-semibold text-ink">{scene.label}</span>
            </div>
          </div>

          <div className="mt-4">
            <span className="label">Scene count</span>
            <Segmented
              value={options.sceneMode}
              options={[
                { value: 'one', label: '1 scene × 4 layouts', title: 'Fast: one AI scene, four designs' },
                { value: 'four', label: '4 scenes · slow', title: 'One scene per layout, about 3–4 minutes' },
              ]}
              onChange={(sceneMode) =>
                setOption({ sceneMode: sceneMode as 'one' | 'four' })
              }
            />
            <p className="hint mt-1.5">
              {options.sceneMode === 'one'
                ? 'Fast and quota-friendly: one AI scene, four different layouts and crops.'
                : 'Four AI scenes can take 3–4 minutes because the free tier allows about one image every 45 seconds. Keep this tab open.'}
            </p>
          </div>

          <div className="mt-3 rounded-xl bg-paper px-3 py-2.5">
            <div className="flex items-center justify-between text-[10px] text-muted">
              <span>Look</span>
              <span className="font-semibold text-ink">{look.label}</span>
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] text-muted">
              <span>Pins</span>
              <span className="font-semibold text-ink">
                {selected.length} × {PRODUCT_RATIOS.find((r) => r.id === options.ratioId)?.label}
              </span>
            </div>
          </div>
        </Step>
      </div>

      <p className="pb-1 text-center text-[10px] leading-relaxed text-muted">
        Free AI scenes via Pollinations · no account or key · the free tier allows about one image
        every 45 seconds
      </p>
    </div>
  )
}
