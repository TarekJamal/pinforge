import type { Doc } from '../types'

const DOC_KEY = 'pinforge.doc.v1'
const SETTINGS_KEY = 'pinforge.ai.v1'
const INPUTS_KEY = 'pinforge.ai.inputs.v1'

interface SavedDoc {
  version: 1
  doc: Doc
}

export function saveDoc(doc: Doc): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(DOC_KEY, JSON.stringify({ version: 1, doc } satisfies SavedDoc))
    return { ok: true }
  } catch {
    return {
      ok: false,
      error: 'This design is too large to auto-save. Export it to keep your work.',
    }
  }
}

export function loadDoc(): Doc | null {
  try {
    const raw = localStorage.getItem(DOC_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedDoc
    if (!parsed?.doc || parsed.version !== 1) return null
    const doc = parsed.doc
    if (!doc.width || !doc.height || !Array.isArray(doc.elements)) return null
    return doc
  } catch {
    return null
  }
}

export function saveSettings(value: unknown) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(value))
  } catch {
    /* storage may be unavailable */
  }
}

export function loadSettings<T>(): T | null {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

export function saveCopyInputs(value: unknown) {
  try {
    localStorage.setItem(INPUTS_KEY, JSON.stringify(value))
  } catch {
    /* ignore */
  }
}

export function loadCopyInputs<T>(): T | null {
  try {
    const raw = localStorage.getItem(INPUTS_KEY)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}
