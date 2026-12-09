import { create } from 'zustand'
import type { Background, Doc, PinCopy, PinElement } from '../types'
import type { Template } from '../data/templates'
import { applyCopy, defaultDoc, docFromTemplate } from '../lib/doc'
import { loadDoc } from '../lib/storage'

export type PanelTab = 'templates' | 'text' | 'elements' | 'background' | 'ai'
export type DialogName = 'settings' | 'export' | 'product' | 'library' | null
export type SaveState = 'saved' | 'saving' | 'error'

interface EditorState {
  doc: Doc
  selectedId: string | null
  editingId: string | null
  panel: PanelTab
  zoom: number
  zoomMode: 'fit' | 'manual'
  showSafe: boolean
  showGrid: boolean
  dialog: DialogName
  copyDialogOpen: boolean
  mobilePanelOpen: boolean
  mobileInspectorOpen: boolean
  history: Doc[]
  future: Doc[]
  saveState: SaveState
  saveNote: string | null
  bgLoading: boolean
  bgLoadingNote: string

  setDoc: (doc: Doc) => void
  updateDoc: (patch: Partial<Doc>, history?: boolean) => void
  setBackground: (background: Background, history?: boolean) => void
  setSize: (width: number, height: number) => void
  addElement: (el: PinElement) => void
  updateElement: (id: string, patch: Partial<PinElement>, history?: boolean) => void
  removeElement: (id: string) => void
  duplicateElement: (id: string) => void
  reorderElement: (id: string, where: 'front' | 'back' | 'up' | 'down') => void
  toggleLock: (id: string) => void
  select: (id: string | null) => void
  setEditing: (id: string | null) => void
  pushHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
  applyTemplate: (template: Template) => void
  applyGeneratedCopy: (copy: PinCopy) => void
  setCaption: (copy: PinCopy | null) => void
  setPanel: (panel: PanelTab) => void
  setZoom: (zoom: number, mode?: 'fit' | 'manual') => void
  toggleSafe: () => void
  toggleGrid: () => void
  openDialog: (dialog: DialogName) => void
  setCopyDialogOpen: (open: boolean) => void
  setMobilePanel: (open: boolean) => void
  setMobileInspector: (open: boolean) => void
  markSaveState: (state: SaveState, note?: string | null) => void
  setBgLoading: (loading: boolean, note?: string) => void
}

const HISTORY_LIMIT = 60

export const useEditor = create<EditorState>((set, get) => ({
  doc: loadDoc() ?? defaultDoc(),
  selectedId: null,
  editingId: null,
  panel: 'templates',
  zoom: 0.6,
  zoomMode: 'fit',
  showSafe: false,
  showGrid: false,
  dialog: null,
  copyDialogOpen: false,
  mobilePanelOpen: false,
  mobileInspectorOpen: false,
  history: [],
  future: [],
  saveState: 'saved',
  saveNote: null,
  bgLoading: false,
  bgLoadingNote: 'Painting your background…',

  pushHistory: () =>
    set((s) => ({
      history: [...s.history.slice(-(HISTORY_LIMIT - 1)), s.doc],
      future: [],
    })),

  setDoc: (doc) => set({ doc, selectedId: null, editingId: null }),

  updateDoc: (patch, history = true) => {
    if (history) get().pushHistory()
    set((s) => ({ doc: { ...s.doc, ...patch, updatedAt: Date.now() } }))
  },

  setBackground: (background, history = true) => {
    if (history) get().pushHistory()
    set((s) => ({ doc: { ...s.doc, background, updatedAt: Date.now() } }))
  },

  setSize: (width, height) => {
    const w = Math.round(Math.min(4000, Math.max(320, width)))
    const h = Math.round(Math.min(4000, Math.max(320, height)))
    get().pushHistory()
    set((s) => ({ doc: { ...s.doc, width: w, height: h, updatedAt: Date.now() } }))
  },

  addElement: (el) => {
    get().pushHistory()
    set((s) => ({
      doc: { ...s.doc, elements: [...s.doc.elements, el], updatedAt: Date.now() },
      selectedId: el.id,
      editingId: null,
      mobileInspectorOpen: false,
    }))
  },

  updateElement: (id, patch, history = true) => {
    if (history) get().pushHistory()
    set((s) => ({
      doc: {
        ...s.doc,
        elements: s.doc.elements.map((el) =>
          el.id === id ? ({ ...el, ...patch } as PinElement) : el,
        ),
        updatedAt: Date.now(),
      },
    }))
  },

  removeElement: (id) => {
    get().pushHistory()
    set((s) => ({
      doc: { ...s.doc, elements: s.doc.elements.filter((el) => el.id !== id), updatedAt: Date.now() },
      selectedId: s.selectedId === id ? null : s.selectedId,
      editingId: s.editingId === id ? null : s.editingId,
    }))
  },

  duplicateElement: (id) => {
    const el = get().doc.elements.find((e) => e.id === id)
    if (!el) return
    const copy = {
      ...structuredClone(el),
      id: `${el.type[0]}_${Math.random().toString(36).slice(2, 9)}`,
      x: el.x + 24,
      y: el.y + 24,
    } as PinElement
    get().pushHistory()
    set((s) => {
      const index = s.doc.elements.findIndex((e) => e.id === id)
      const next = [...s.doc.elements]
      next.splice(index + 1, 0, copy)
      return {
        doc: { ...s.doc, elements: next, updatedAt: Date.now() },
        selectedId: copy.id,
      }
    })
  },

  reorderElement: (id, where) => {
    const elements = get().doc.elements
    const index = elements.findIndex((e) => e.id === id)
    if (index === -1) return
    let target = index
    if (where === 'front') target = elements.length - 1
    if (where === 'back') target = 0
    if (where === 'up') target = Math.min(elements.length - 1, index + 1)
    if (where === 'down') target = Math.max(0, index - 1)
    if (target === index) return
    get().pushHistory()
    set((s) => {
      const next = [...s.doc.elements]
      const [item] = next.splice(index, 1)
      next.splice(target, 0, item)
      return { doc: { ...s.doc, elements: next, updatedAt: Date.now() } }
    })
  },

  toggleLock: (id) => {
    get().pushHistory()
    set((s) => ({
      doc: {
        ...s.doc,
        elements: s.doc.elements.map((el) =>
          el.id === id ? { ...el, locked: !el.locked } : el,
        ),
        updatedAt: Date.now(),
      },
      selectedId: s.selectedId === id ? null : s.selectedId,
    }))
  },

  select: (id) => set({ selectedId: id, editingId: null }),
  setEditing: (id) => set({ editingId: id, selectedId: id }),

  undo: () =>
    set((s) => {
      if (s.history.length === 0) return s
      const previous = s.history[s.history.length - 1]
      const stillThere = previous.elements.some((e) => e.id === s.selectedId)
      return {
        doc: previous,
        history: s.history.slice(0, -1),
        future: [s.doc, ...s.future].slice(0, HISTORY_LIMIT),
        selectedId: stillThere ? s.selectedId : null,
        editingId: null,
      }
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return s
      const next = s.future[0]
      const stillThere = next.elements.some((e) => e.id === s.selectedId)
      return {
        doc: next,
        history: [...s.history.slice(-(HISTORY_LIMIT - 1)), s.doc],
        future: s.future.slice(1),
        selectedId: stillThere ? s.selectedId : null,
        editingId: null,
      }
    }),

  canUndo: () => get().history.length > 0,
  canRedo: () => get().future.length > 0,

  applyTemplate: (template) => {
    get().pushHistory()
    set({
      doc: docFromTemplate(template),
      selectedId: null,
      editingId: null,
    })
  },

  applyGeneratedCopy: (copy) => {
    get().pushHistory()
    set((s) => ({ doc: applyCopy(s.doc, copy), selectedId: null, editingId: null }))
  },

  setCaption: (caption) => {
    get().pushHistory()
    set((s) => ({ doc: { ...s.doc, caption, updatedAt: Date.now() } }))
  },

  setPanel: (panel) => set({ panel }),
  setZoom: (zoom, mode = 'manual') => set({ zoom: Math.min(3, Math.max(0.08, zoom)), zoomMode: mode }),
  toggleSafe: () => set((s) => ({ showSafe: !s.showSafe })),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  openDialog: (dialog) => set({ dialog }),
  setCopyDialogOpen: (open) => set({ copyDialogOpen: open }),
  setMobilePanel: (open) => set({ mobilePanelOpen: open }),
  setMobileInspector: (open) => set({ mobileInspectorOpen: open }),
  markSaveState: (saveState, saveNote = null) => set({ saveState, saveNote }),
  setBgLoading: (bgLoading, bgLoadingNote = 'Painting your background…') =>
    set({ bgLoading, bgLoadingNote }),
}))
