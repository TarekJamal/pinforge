import { create } from 'zustand'
import type { Background, Doc, PinElement } from '../types'
import { idbGet, idbSet } from '../lib/idb'
import { uid } from '../lib/utils'

const PINS_KEY = 'pins'
const TEMPLATES_KEY = 'templates'

export interface SavedPin {
  id: string
  name: string
  doc: Doc
  savedAt: number
}

export interface SavedTemplate {
  id: string
  name: string
  width: number
  height: number
  background: Background
  elements: PinElement[]
  savedAt: number
}

interface LibraryBackup {
  app: 'pinforge'
  version: 1
  exportedAt: string
  pins: SavedPin[]
  templates: SavedTemplate[]
}

export interface LibraryImportResult {
  pins: number
  templates: number
}

interface LibraryState {
  pins: SavedPin[]
  templates: SavedTemplate[]
  hydrated: boolean
  hydrate: () => Promise<void>
  savePin: (doc: Doc) => void
  savePins: (docs: Doc[]) => void
  deletePin: (id: string) => void
  duplicatePin: (id: string) => SavedPin | null
  saveTemplate: (doc: Doc) => void
  deleteTemplate: (id: string) => void
  exportBackup: () => string
  importBackup: (raw: string) => LibraryImportResult | { error: string }
}

function validBackground(value: unknown): boolean {
  return Boolean(value) && typeof (value as Background).kind === 'string'
}

function cleanPins(value: unknown): SavedPin[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (pin): pin is SavedPin =>
      Boolean(pin) &&
      typeof pin.id === 'string' &&
      typeof pin.name === 'string' &&
      typeof pin.savedAt === 'number' &&
      Boolean(pin.doc) &&
      Array.isArray((pin.doc as Doc).elements) &&
      typeof (pin.doc as Doc).width === 'number' &&
      typeof (pin.doc as Doc).height === 'number' &&
      validBackground((pin.doc as Doc).background),
  )
}

function cleanTemplates(value: unknown): SavedTemplate[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (tpl): tpl is SavedTemplate =>
      Boolean(tpl) &&
      typeof tpl.id === 'string' &&
      typeof tpl.name === 'string' &&
      typeof tpl.width === 'number' &&
      typeof tpl.height === 'number' &&
      typeof tpl.savedAt === 'number' &&
      validBackground(tpl.background) &&
      Array.isArray(tpl.elements),
  )
}

export const useLibrary = create<LibraryState>((set, get) => ({
  pins: [],
  templates: [],
  hydrated: false,

  hydrate: async () => {
    if (get().hydrated) return
    const [pins, templates] = await Promise.all([
      idbGet<SavedPin[]>(PINS_KEY),
      idbGet<SavedTemplate[]>(TEMPLATES_KEY),
    ])
    set({
      pins: cleanPins(pins).sort((a, b) => b.savedAt - a.savedAt),
      templates: cleanTemplates(templates).sort((a, b) => b.savedAt - a.savedAt),
      hydrated: true,
    })
  },

  savePin: (doc) => {
    get().savePins([doc])
  },

  savePins: (docs) => {
    if (!docs.length) return
    const now = Date.now()
    set((state) => {
      const next = new Map(state.pins.map((pin) => [pin.id, pin]))
      for (const doc of docs) {
        next.set(doc.id, {
          id: doc.id,
          name: doc.name.trim() || 'Untitled pin',
          doc: structuredClone(doc),
          savedAt: now,
        })
      }
      const pins = [...next.values()].sort((a, b) => b.savedAt - a.savedAt)
      void idbSet(PINS_KEY, pins)
      return { pins }
    })
  },

  deletePin: (id) => {
    set((state) => {
      const pins = state.pins.filter((pin) => pin.id !== id)
      void idbSet(PINS_KEY, pins)
      return { pins }
    })
  },

  duplicatePin: (id) => {
    const source = get().pins.find((pin) => pin.id === id)
    if (!source) return null
    const doc = structuredClone(source.doc)
    doc.id = uid('doc')
    doc.name = `${source.name} copy`
    doc.updatedAt = Date.now()
    const entry: SavedPin = {
      id: doc.id,
      name: doc.name,
      doc,
      savedAt: Date.now(),
    }
    set((state) => {
      const pins = [entry, ...state.pins]
      void idbSet(PINS_KEY, pins)
      return { pins }
    })
    return entry
  },

  saveTemplate: (doc) => {
    const entry: SavedTemplate = {
      id: uid('tpl'),
      name: doc.name.trim() || 'Untitled template',
      width: doc.width,
      height: doc.height,
      background: structuredClone(doc.background),
      elements: structuredClone(doc.elements),
      savedAt: Date.now(),
    }
    set((state) => {
      const templates = [entry, ...state.templates]
      void idbSet(TEMPLATES_KEY, templates)
      return { templates }
    })
  },

  deleteTemplate: (id) => {
    set((state) => {
      const templates = state.templates.filter((tpl) => tpl.id !== id)
      void idbSet(TEMPLATES_KEY, templates)
      return { templates }
    })
  },

  exportBackup: () => {
    const { pins, templates } = get()
    const backup: LibraryBackup = {
      app: 'pinforge',
      version: 1,
      exportedAt: new Date().toISOString(),
      pins,
      templates,
    }
    return JSON.stringify(backup)
  },

  importBackup: (raw) => {
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return { error: 'That file is not valid JSON.' }
    }
    if (!parsed || typeof parsed !== 'object') {
      return { error: 'That file does not look like a PinForge library backup.' }
    }
    const data = parsed as { app?: unknown; pins?: unknown; templates?: unknown }
    if (data.app !== 'pinforge') {
      return { error: 'That is not a PinForge library backup.' }
    }
    const importedPins = cleanPins(data.pins)
    const importedTemplates = cleanTemplates(data.templates)
    if (!importedPins.length && !importedTemplates.length) {
      return { error: 'No valid pins or templates were found in that file.' }
    }

    set((state) => {
      const pinMap = new Map(state.pins.map((pin) => [pin.id, pin]))
      for (const pin of importedPins) pinMap.set(pin.id, pin)
      const pins = [...pinMap.values()].sort((a, b) => b.savedAt - a.savedAt)

      const templateMap = new Map(state.templates.map((tpl) => [tpl.id, tpl]))
      for (const tpl of importedTemplates) templateMap.set(tpl.id, tpl)
      const templates = [...templateMap.values()].sort((a, b) => b.savedAt - a.savedAt)

      void idbSet(PINS_KEY, pins)
      void idbSet(TEMPLATES_KEY, templates)
      return { pins, templates }
    })

    return { pins: importedPins.length, templates: importedTemplates.length }
  },
}))
