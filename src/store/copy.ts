import { create } from 'zustand'
import type { PinCopy } from '../types'
import { generateLocalCopy, type CopyInput, type Format, type Goal, type Tone } from '../lib/copy'
import { aiEnabled, generateCopyWithAi } from '../lib/ai'
import { useSettings } from './settings'
import { loadCopyInputs, saveCopyInputs } from '../lib/storage'

interface CopyState {
  input: CopyInput
  results: PinCopy[] | null
  source: 'ai' | 'local' | 'fallback' | null
  loading: boolean
  error: string | null
  usedTopic: string
  setInput: (patch: Partial<CopyInput>) => void
  generate: () => Promise<void>
  clear: () => void
}

const stored = loadCopyInputs<Partial<CopyInput>>()

export const useCopy = create<CopyState>((set, get) => ({
  input: {
    topic: stored?.topic ?? 'easy sourdough for beginners',
    audience: stored?.audience ?? '',
    tone: (stored?.tone as Tone) ?? 'friendly',
    goal: (stored?.goal as Goal) ?? 'traffic',
    format: (stored?.format as Format) ?? 'auto',
  },
  results: null,
  source: null,
  loading: false,
  error: null,
  usedTopic: '',
  setInput: (patch) =>
    set((s) => {
      const input = { ...s.input, ...patch }
      saveCopyInputs(input)
      return { input }
    }),
  generate: async () => {
    const input = get().input
    if (!input.topic.trim()) {
      set({ error: 'Add a topic first — even three words is enough.' })
      return
    }
    const settings = useSettings.getState().settings
    set({ loading: true, error: null })
    try {
      if (aiEnabled(settings)) {
        const results = await generateCopyWithAi(settings, input)
        set({ results, loading: false, source: 'ai', usedTopic: input.topic, error: null })
      } else {
        const results = generateLocalCopy(input)
        set({ results, loading: false, source: 'local', usedTopic: input.topic, error: null })
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.'
      const results = generateLocalCopy(input)
      set({
        results,
        loading: false,
        source: 'fallback',
        usedTopic: input.topic,
        error: message,
      })
    }
  },
  clear: () => set({ results: null, source: null, error: null }),
}))
