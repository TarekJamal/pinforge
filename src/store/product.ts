import { create } from 'zustand'
import type { Doc, PinCopy } from '../types'
import {
  DEFAULT_BRAND,
  PRODUCT_SCENES,
  PRODUCT_TEMPLATES,
  PRODUCT_TEMPLATE_DEFAULT,
  lookById,
  ratioById,
  sceneById,
  type BrandKit,
  type ProductTemplateId,
} from '../data/product'
import { generateAiBackground } from '../lib/ai'
import { removeFlatBackground } from '../lib/cutout'
import { fileToImage } from '../lib/image'
import { idbGet, idbSet } from '../lib/idb'
import {
  buildProductCopies,
  composeProductDoc,
  type ProductAsset,
} from '../lib/product'
import { uid } from '../lib/utils'
import { useEditor } from './editor'
import { useToast } from './toast'

export interface StudioOptions {
  sceneId: string
  lookId: string
  ratioId: string
  keywords: string
  sceneMode: 'one' | 'four'
  templates: ProductTemplateId[]
  tolerance: number
}

export interface ProductVariant {
  id: string
  doc: Doc
  copy: PinCopy
  template: ProductTemplateId
  sceneId: string
  backgroundSrc: string | null
  usedAi: boolean
  note?: string
}

interface PersistedStudio {
  products: ProductAsset[]
  model: ProductAsset | null
  options: StudioOptions
  brand: BrandKit
}

const DEFAULT_OPTIONS: StudioOptions = {
  sceneId: 'studio',
  lookId: 'clean',
  ratioId: 'pin',
  keywords: '',
  sceneMode: 'one',
  templates: [...PRODUCT_TEMPLATE_DEFAULT],
  tolerance: 30,
}

let activeAbort: AbortController | null = null
let saveTimer: number | undefined

function scheduleSave() {
  if (typeof window === 'undefined') return
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    const state = useProduct.getState()
    void idbSet('studio', {
      products: state.products,
      model: state.model,
      options: state.options,
      brand: state.brand,
    } satisfies PersistedStudio)
  }, 500)
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

function retrySeconds(message: string): number | null {
  const match = message.match(/about\s+(\d+)\s*s/i)
  if (!match) return null
  const seconds = Number(match[1])
  return Number.isFinite(seconds) && seconds > 0 && seconds < 180 ? seconds : null
}

function wait(seconds: number, signal: AbortSignal, onTick: (left: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    let left = seconds
    onTick(left)
    const timer = window.setInterval(() => {
      if (signal.aborted) {
        window.clearInterval(timer)
        reject(new DOMException('Aborted', 'AbortError'))
        return
      }
      left -= 1
      onTick(Math.max(0, left))
      if (left <= 0) {
        window.clearInterval(timer)
        resolve()
      }
    }, 1000)
  })
}

async function sceneImage(
  sceneId: string,
  width: number,
  height: number,
  signal: AbortSignal,
  onWait: (seconds: number) => void,
  allowWait = true,
): Promise<{ src: string | null; error: string | null }> {
  const scene = sceneById(sceneId)
  let lastError = ''
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const src = await generateAiBackground(
        {
          prompt: scene.prompt,
          styleModifier: `${scene.modifier}, empty set, no products, no people, clear negative space`,
          width,
          height,
        },
        signal,
      )
      return { src, error: null }
    } catch (error) {
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
      lastError = messageOf(error)
      const seconds = retrySeconds(lastError)
      if (allowWait && seconds && attempt === 0) {
        await wait(seconds + 2, signal, onWait)
        continue
      }
      return { src: null, error: lastError }
    }
  }
  return { src: null, error: lastError }
}

interface ProductState {
  hydrated: boolean
  products: ProductAsset[]
  model: ProductAsset | null
  options: StudioOptions
  brand: BrandKit
  variants: ProductVariant[]
  generating: boolean
  progress: string
  progressPct: number
  error: string | null
  busy: boolean
  regenerating: string | null

  hydrate: () => Promise<void>
  addProducts: (files: File[] | FileList) => Promise<void>
  setModel: (file: File | null) => Promise<void>
  recut: (id: string) => Promise<void>
  toggleCutout: (id: string) => Promise<void>
  updateAsset: (id: string, patch: Partial<Pick<ProductAsset, 'name'>>) => void
  removeAsset: (id: string) => void
  setOption: (patch: Partial<StudioOptions>) => void
  toggleTemplate: (id: ProductTemplateId) => void
  updateBrand: (patch: Partial<BrandKit>) => void
  generate: () => Promise<void>
  cancel: () => void
  regenerate: (id: string) => Promise<void>
  updateVariantCopy: (id: string, patch: Partial<PinCopy>) => void
  removeVariant: (id: string) => void
  useVariant: (id: string) => void
  clearAll: () => void
}

const TEMPLATE_IDS = new Set(PRODUCT_TEMPLATES.map((template) => template.id))

function cleanTemplates(value: unknown): ProductTemplateId[] {
  if (!Array.isArray(value)) return [...PRODUCT_TEMPLATE_DEFAULT]
  const list = value.filter(
    (id): id is ProductTemplateId => typeof id === 'string' && TEMPLATE_IDS.has(id as ProductTemplateId),
  )
  return list.length ? [...new Set(list)].slice(0, 4) : [...PRODUCT_TEMPLATE_DEFAULT]
}

export const useProduct = create<ProductState>((set, get) => ({
  hydrated: false,
  products: [],
  model: null,
  options: { ...DEFAULT_OPTIONS, templates: [...PRODUCT_TEMPLATE_DEFAULT] },
  brand: { ...DEFAULT_BRAND },
  variants: [],
  generating: false,
  progress: '',
  progressPct: 0,
  error: null,
  busy: false,
  regenerating: null,

  hydrate: async () => {
    if (get().hydrated) return
    const stored = await idbGet<PersistedStudio>('studio')
    if (stored) {
      const options = stored.options ?? DEFAULT_OPTIONS
      set({
        products: Array.isArray(stored.products) ? stored.products.slice(0, 5) : [],
        model: stored.model ?? null,
        options: {
          ...DEFAULT_OPTIONS,
          ...options,
          templates: cleanTemplates(options.templates),
          tolerance: Math.min(80, Math.max(8, Number(options.tolerance) || 30)),
          sceneMode: options.sceneMode === 'four' ? 'four' : 'one',
        },
        brand: { ...DEFAULT_BRAND, ...(stored.brand ?? {}) },
      })
    }
    set({ hydrated: true })
  },

  addProducts: async (files) => {
    const room = 5 - get().products.length
    if (room <= 0) {
      useToast.getState().push('You can add up to 5 product photos. Remove one first.', 'error')
      return
    }
    const list = Array.from(files).filter((file) => file.type.startsWith('image/')).slice(0, room)
    if (!list.length) {
      useToast.getState().push('Choose JPG, PNG or WEBP photos.', 'error')
      return
    }
    set({ busy: true, error: null })
    let added = 0
    try {
      for (const file of list) {
        const processed = await fileToImage(file, 1400)
        let cutout: Awaited<ReturnType<typeof removeFlatBackground>> | null = null
        try {
          cutout = await removeFlatBackground(processed.src, get().options.tolerance)
        } catch {
          cutout = null
        }
        const asset: ProductAsset = {
          id: uid('prod'),
          name: file.name.replace(/\.[a-z0-9]{2,5}$/i, ''),
          role: 'product',
          src: processed.src,
          width: processed.width,
          height: processed.height,
          cutoutSrc: cutout?.src ?? null,
          cutoutWidth: cutout?.width ?? 0,
          cutoutHeight: cutout?.height ?? 0,
          useCutout: Boolean(cutout && cutout.removed > 0.015),
          cutoutRemoved: cutout?.removed ?? 0,
        }
        set((state) => ({ products: [...state.products, asset].slice(0, 5) }))
        added += 1
      }
      scheduleSave()
      useToast
        .getState()
        .push(added > 1 ? `${added} product photos added and cut out` : 'Product photo added', 'success')
    } catch (error) {
      useToast.getState().push(messageOf(error), 'error')
    } finally {
      set({ busy: false })
    }
  },

  setModel: async (file) => {
    if (!file) {
      set({ model: null })
      scheduleSave()
      return
    }
    set({ busy: true, error: null })
    try {
      const processed = await fileToImage(file, 1200)
      let cutout: Awaited<ReturnType<typeof removeFlatBackground>> | null = null
      try {
        cutout = await removeFlatBackground(processed.src, get().options.tolerance)
      } catch {
        cutout = null
      }
      set({
        model: {
          id: uid('model'),
          name: file.name.replace(/\.[a-z0-9]{2,5}$/i, ''),
          role: 'model',
          src: processed.src,
          width: processed.width,
          height: processed.height,
          cutoutSrc: cutout?.src ?? null,
          cutoutWidth: cutout?.width ?? 0,
          cutoutHeight: cutout?.height ?? 0,
          useCutout: false,
          cutoutRemoved: cutout?.removed ?? 0,
        },
      })
      scheduleSave()
      useToast.getState().push('Model photo added', 'success')
    } catch (error) {
      useToast.getState().push(messageOf(error), 'error')
    } finally {
      set({ busy: false })
    }
  },

  recut: async (id) => {
    const state = get()
    const asset =
      state.products.find((item) => item.id === id) ??
      (state.model?.id === id ? state.model : null)
    if (!asset) return
    set({ busy: true })
    try {
      const cutout = await removeFlatBackground(asset.src, state.options.tolerance)
      const usable = cutout.removed > 0.008
      const patch: Partial<ProductAsset> = {
        cutoutSrc: usable ? cutout.src : null,
        cutoutWidth: usable ? cutout.width : 0,
        cutoutHeight: usable ? cutout.height : 0,
        cutoutRemoved: cutout.removed,
        useCutout: usable,
      }
      set((current) => ({
        products: current.products.map((item) =>
          item.id === id ? { ...item, ...patch } : item,
        ),
        model:
          current.model?.id === id ? { ...current.model, ...patch } : current.model,
      }))
      scheduleSave()
      useToast
        .getState()
        .push(
          usable
            ? 'Background removed — adjust the tolerance if edges look rough.'
            : 'Not much background was removed. Try a photo with a plain backdrop.',
          usable ? 'success' : 'error',
        )
    } catch (error) {
      useToast.getState().push(messageOf(error), 'error')
    } finally {
      set({ busy: false })
    }
  },

  toggleCutout: async (id) => {
    const state = get()
    const asset =
      state.products.find((item) => item.id === id) ??
      (state.model?.id === id ? state.model : null)
    if (!asset) return
    if (!asset.useCutout && !asset.cutoutSrc) {
      await get().recut(id)
      return
    }
    set((current) => ({
      products: current.products.map((item) =>
        item.id === id ? { ...item, useCutout: !item.useCutout } : item,
      ),
      model:
        current.model?.id === id
          ? { ...current.model, useCutout: !current.model.useCutout }
          : current.model,
    }))
    scheduleSave()
  },

  updateAsset: (id, patch) => {
    set((state) => ({
      products: state.products.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
      model: state.model?.id === id ? { ...state.model, ...patch } : state.model,
    }))
    scheduleSave()
  },

  removeAsset: (id) => {
    set((state) => ({
      products: state.products.filter((item) => item.id !== id),
      model: state.model?.id === id ? null : state.model,
    }))
    scheduleSave()
  },

  setOption: (patch) => {
    set((state) => ({ options: { ...state.options, ...patch }, error: null }))
    scheduleSave()
  },

  toggleTemplate: (id) => {
    const state = get()
    const current = state.options.templates
    if (current.includes(id)) {
      if (current.length === 1) return
      set({
        options: { ...state.options, templates: current.filter((item) => item !== id) },
      })
    } else {
      if (current.length >= 4) {
        useToast.getState().push('Pick up to four layouts per batch.', 'error')
        return
      }
      set({ options: { ...state.options, templates: [...current, id] } })
    }
    scheduleSave()
  },

  updateBrand: (patch) => {
    set((state) => ({ brand: { ...state.brand, ...patch } }))
    scheduleSave()
  },

  generate: async () => {
    const state = get()
    if (!state.products.length) {
      set({ error: 'Add at least one product photo to start.' })
      return
    }
    if (state.generating) return
    const templates = state.options.templates.length
      ? state.options.templates
      : [...PRODUCT_TEMPLATE_DEFAULT]
    const ratio = ratioById(state.options.ratioId)
    const look = lookById(state.options.lookId)
    const selectedIndex = Math.max(
      0,
      PRODUCT_SCENES.findIndex((scene) => scene.id === state.options.sceneId),
    )
    const scenes =
      state.options.sceneMode === 'four'
        ? templates.map(
            (_, index) =>
              PRODUCT_SCENES[(selectedIndex + index) % PRODUCT_SCENES.length],
          )
        : [sceneById(state.options.sceneId)]

    const controller = new AbortController()
    activeAbort = controller
    set({
      generating: true,
      variants: [],
      error: null,
      progress: 'Warming up the studio…',
      progressPct: 6,
    })

    try {
      const backgrounds: Array<string | null> = []
      let firstError = ''
      for (let index = 0; index < scenes.length; index += 1) {
        const scene = scenes[index]
        set({
          progress:
            scenes.length > 1
              ? `Painting scene ${index + 1} of ${scenes.length} — ${scene.label}…`
              : `Painting “${scene.label}”…`,
          progressPct: 8 + Math.round((index / scenes.length) * 62),
        })
        const result = await sceneImage(
          scene.id,
          ratio.width,
          ratio.height,
          controller.signal,
          (seconds) =>
            set({
              progress: `Free image slot is busy — retrying in ${seconds}s…`,
            }),
          state.options.sceneMode === 'four',
        )
        backgrounds.push(result.src)
        if (result.error && !firstError) firstError = result.error
        set({ progressPct: 8 + Math.round(((index + 1) / scenes.length) * 62) })
      }

      if (controller.signal.aborted) return

      set({ progress: 'Composing your pins…', progressPct: 78 })
      const copies = buildProductCopies(
        { products: state.products, keywords: state.options.keywords },
        Date.now(),
      )
      const variants = templates.map((template, index) => {
        const scene = scenes[index % scenes.length]
        const backgroundSrc = backgrounds[index % backgrounds.length] ?? null
        const copy = copies[index % copies.length]
        const doc = composeProductDoc({
          template,
          copy,
          ratio,
          look,
          backgroundSrc,
          products: state.products,
          model: state.model,
          brand: state.brand,
        })
        return {
          id: uid('var'),
          doc,
          copy,
          template,
          sceneId: scene.id,
          backgroundSrc,
          usedAi: Boolean(backgroundSrc),
          note: backgroundSrc ? undefined : 'Studio gradient',
        } satisfies ProductVariant
      })

      const aiCount = backgrounds.filter(Boolean).length
      set({
        variants,
        generating: false,
        progress: '',
        progressPct: 100,
        error: aiCount === 0 && firstError ? firstError : null,
      })
      if (aiCount === 0) {
        useToast
          .getState()
          .push('AI scenes were busy — your pins use studio gradients. Retry a card anytime.', 'error')
      } else if (aiCount < scenes.length) {
        useToast
          .getState()
          .push('Some scenes were busy — the rest use studio gradients.', 'error')
      } else {
        useToast.getState().push(`${variants.length} product pins ready`, 'success')
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        set({ error: messageOf(error) })
        useToast.getState().push(messageOf(error), 'error')
      }
    } finally {
      if (activeAbort === controller) activeAbort = null
      set({ generating: false, progress: '' })
    }
  },

  cancel: () => {
    activeAbort?.abort()
    activeAbort = null
    set({ generating: false, progress: '', progressPct: 0 })
  },

  regenerate: async (id) => {
    const state = get()
    const variant = state.variants.find((item) => item.id === id)
    if (!variant || state.regenerating) return
    const ratio = ratioById(state.options.ratioId)
    const look = lookById(state.options.lookId)
    const controller = new AbortController()
    activeAbort = controller
    set({ regenerating: id, error: null })
    try {
      const copies = buildProductCopies(
        { products: state.products, keywords: state.options.keywords },
        Date.now(),
      )
      const copy = copies[0]
      let backgroundSrc = variant.backgroundSrc
      let note = variant.note
      const result = await sceneImage(
        variant.sceneId,
        ratio.width,
        ratio.height,
        controller.signal,
        (seconds) =>
          set({ progress: `Free image slot is busy — retrying in ${seconds}s…` }),
      )
      if (result.src) {
        backgroundSrc = result.src
        note = undefined
      } else if (result.error) {
        note = backgroundSrc ? 'Previous scene kept' : 'Studio gradient kept'
      }
      if (controller.signal.aborted) return

      const doc = composeProductDoc({
        template: variant.template,
        copy,
        ratio,
        look,
        backgroundSrc,
        products: state.products,
        model: state.model,
        brand: state.brand,
      })
      set((current) => ({
        variants: current.variants.map((item) =>
          item.id === id
            ? {
                ...item,
                doc,
                copy,
                backgroundSrc,
                usedAi: Boolean(backgroundSrc),
                note,
              }
            : item,
        ),
      }))
      useToast
        .getState()
        .push(
          result.src ? 'New scene and copy generated' : 'New copy ready — scene kept',
          result.src ? 'success' : 'error',
        )
    } catch (error) {
      if (!controller.signal.aborted) useToast.getState().push(messageOf(error), 'error')
    } finally {
      if (activeAbort === controller) activeAbort = null
      set({ regenerating: null, progress: '' })
    }
  },

  updateVariantCopy: (id, patch) => {
    const state = get()
    const variant = state.variants.find((item) => item.id === id)
    if (!variant) return
    const copy = { ...variant.copy, ...patch }
    const doc = composeProductDoc({
      template: variant.template,
      copy,
      ratio: ratioById(state.options.ratioId),
      look: lookById(state.options.lookId),
      backgroundSrc: variant.backgroundSrc,
      products: state.products,
      model: state.model,
      brand: state.brand,
    })
    set((current) => ({
      variants: current.variants.map((item) =>
        item.id === id ? { ...item, copy, doc } : item,
      ),
    }))
  },

  removeVariant: (id) => {
    set((state) => ({ variants: state.variants.filter((item) => item.id !== id) }))
  },

  useVariant: (id) => {
    const variant = get().variants.find((item) => item.id === id)
    if (!variant) return
    useEditor.getState().setDoc(variant.doc)
    useEditor.getState().openDialog(null)
    useEditor.getState().setMobilePanel(false)
    useToast.getState().push('Pin added to the editor — tweak anything you like', 'success')
  },

  clearAll: () => {
    set({
      products: [],
      model: null,
      variants: [],
      options: { ...DEFAULT_OPTIONS, templates: [...PRODUCT_TEMPLATE_DEFAULT] },
      error: null,
      progress: '',
      progressPct: 0,
    })
    scheduleSave()
  },
}))
