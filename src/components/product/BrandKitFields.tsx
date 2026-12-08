import { useRef, useState } from 'react'
import { ImagePlus, Loader2, X } from 'lucide-react'
import { FONTS } from '../../data/fonts'
import type { BrandKit } from '../../data/product'
import { fileToImage } from '../../lib/image'
import { useProduct } from '../../store/product'
import { useToast } from '../../store/toast'
import { Toggle } from '../controls'

export function BrandKitFields() {
  const brand = useProduct((s) => s.brand)
  const updateBrand = useProduct((s) => s.updateBrand)
  const push = useToast((s) => s.push)
  const logoRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const patch = (value: Partial<BrandKit>) => updateBrand(value)

  const uploadLogo = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      const processed = await fileToImage(file, 600)
      patch({ logo: processed.src, logoWidth: processed.width, logoHeight: processed.height })
      push('Logo added to your brand kit', 'success')
    } catch (error) {
      push(error instanceof Error ? error.message : 'Could not read that logo.', 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-3">
      <Toggle
        checked={brand.enabled}
        onChange={(enabled) => patch({ enabled })}
        label="Apply my brand kit"
        description="Uses your accent, fonts, logo and website on every composed pin."
      />

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="label">Brand name</span>
          <input
            className="input h-8 text-[12px]"
            value={brand.name}
            placeholder="e.g. North + Pine"
            onChange={(event) => patch({ name: event.target.value })}
          />
        </label>
        <label className="block">
          <span className="label">Website</span>
          <input
            className="input h-8 text-[12px]"
            value={brand.website}
            placeholder="yourbrand.com"
            onChange={(event) => patch({ website: event.target.value })}
          />
        </label>
        <label className="block">
          <span className="label">Display font</span>
          <select
            className="input h-8 text-[12px]"
            value={brand.displayFont}
            onChange={(event) => patch({ displayFont: event.target.value })}
          >
            {FONTS.map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Body font</span>
          <select
            className="input h-8 text-[12px]"
            value={brand.bodyFont}
            onChange={(event) => patch({ bodyFont: event.target.value })}
          >
            {FONTS.filter((font) => font.category !== 'Display').map((font) => (
              <option key={font.id} value={font.id}>
                {font.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-3">
        <div>
          <span className="label">Accent</span>
          <div className="flex items-center gap-2">
            <input
              type="color"
              className="h-8 w-10 cursor-pointer rounded-md border border-line bg-white p-0.5"
              value={brand.accent}
              onChange={(event) => patch({ accent: event.target.value })}
              aria-label="Brand accent color"
            />
            <input
              className="input h-8 w-[92px] font-mono text-[11px] uppercase"
              value={brand.accent}
              onChange={(event) => patch({ accent: event.target.value })}
              spellCheck={false}
            />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <span className="label">Logo</span>
          <div className="flex items-center gap-2">
            <input
              ref={logoRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                void uploadLogo(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            {brand.logo ? (
              <div className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-paper px-2 py-1">
                <img src={brand.logo} alt="Brand logo" className="h-6 max-w-[70px] object-contain" />
                <button
                  type="button"
                  className="text-muted hover:text-rose"
                  onClick={() => patch({ logo: null, logoWidth: 0, logoHeight: 0 })}
                  title="Remove logo"
                >
                  <X size={13} />
                </button>
              </div>
            ) : null}
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => logoRef.current?.click()}
              disabled={busy}
            >
              {busy ? <Loader2 size={12} className="spin" /> : <ImagePlus size={12} />}
              {brand.logo ? 'Replace' : 'Upload'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
