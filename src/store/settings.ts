import { create } from 'zustand'
import { DEFAULT_AI_SETTINGS, PROVIDERS, type AiSettings } from '../lib/ai'
import { loadSettings, saveSettings } from '../lib/storage'

interface SettingsState {
  settings: AiSettings
  settingsOpen: boolean
  update: (patch: Partial<AiSettings>) => void
  setProvider: (id: string) => void
  reset: () => void
  setSettingsOpen: (open: boolean) => void
}

const stored = loadSettings<AiSettings>()
const initial: AiSettings =
  stored && typeof stored.baseUrl === 'string' && typeof stored.model === 'string'
    ? { ...DEFAULT_AI_SETTINGS, ...stored }
    : DEFAULT_AI_SETTINGS

export const useSettings = create<SettingsState>((set) => ({
  settings: initial,
  settingsOpen: false,
  update: (patch) =>
    set((s) => {
      const settings = { ...s.settings, ...patch }
      saveSettings(settings)
      return { settings }
    }),
  setProvider: (id) =>
    set((s) => {
      const provider = PROVIDERS.find((p) => p.id === id)
      if (!provider) return s
      const settings: AiSettings = {
        ...s.settings,
        provider: id,
        baseUrl: provider.baseUrl,
        model: provider.model,
      }
      saveSettings(settings)
      return { settings }
    }),
  reset: () =>
    set(() => {
      saveSettings(DEFAULT_AI_SETTINGS)
      return { settings: DEFAULT_AI_SETTINGS }
    }),
  setSettingsOpen: (settingsOpen) => set({ settingsOpen }),
}))
