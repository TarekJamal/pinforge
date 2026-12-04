import { useEffect, useState } from 'react'
import { Check, Eye, EyeOff, KeyRound, Loader2, Lock, RefreshCw, Wifi } from 'lucide-react'
import { PROVIDERS, testAiConnection } from '../lib/ai'
import { useSettings } from '../store/settings'
import { Modal } from './Modal'
import { cn } from '../lib/utils'

export function SettingsDialog() {
  const settings = useSettings((s) => s.settings)
  const open = useSettings((s) => s.settingsOpen)
  const setOpen = useSettings((s) => s.setSettingsOpen)
  const update = useSettings((s) => s.update)
  const setProvider = useSettings((s) => s.setProvider)
  const reset = useSettings((s) => s.reset)
  const [showKey, setShowKey] = useState(false)
  const [status, setStatus] = useState<'idle' | 'testing' | 'ok' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const provider = PROVIDERS.find((p) => p.id === settings.provider) ?? PROVIDERS[0]

  useEffect(() => {
    setStatus('idle')
    setMessage('')
  }, [settings.provider, settings.baseUrl, settings.model, settings.apiKey])

  const test = async () => {
    setStatus('testing')
    setMessage('')
    try {
      const reply = await testAiConnection(settings)
      setStatus('ok')
      setMessage(`Connected. The model replied “${reply.slice(0, 32)}”.`)
    } catch (err) {
      setStatus('error')
      setMessage(err instanceof Error ? err.message : 'Could not connect.')
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="AI settings"
      subtitle="Optional. The free built-in generator and AI backgrounds work without a key."
      icon={<KeyRound size={17} />}
      size="md"
      footer={
        <div className="flex items-center justify-between gap-3">
          <button
            className="flex items-center gap-1.5 text-[11px] font-semibold text-muted hover:text-ink"
            onClick={() => {
              reset()
              setStatus('idle')
              setMessage('')
            }}
          >
            <RefreshCw size={12} /> Reset to free defaults
          </button>
          <button className="btn btn-primary" onClick={() => setOpen(false)}>
            Done
          </button>
        </div>
      }
    >
      <div className="space-y-4 px-5 py-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper/60 p-3">
          <Lock size={14} className="mt-0.5 flex-none text-[#4f8a5b]" />
          <p className="text-[11px] leading-relaxed text-muted">
            Your key is stored only in this browser (localStorage) and sent directly to the provider
            you choose. For a public launch, proxy requests through your own server.
          </p>
        </div>

        <label className="block">
          <span className="label">Provider</span>
          <select className="select" value={settings.provider} onChange={(e) => setProvider(e.target.value)}>
            {PROVIDERS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <p className="hint mt-1.5">{provider.help}</p>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">Base URL</span>
            <input
              className="input font-mono text-[11.5px]"
              value={settings.baseUrl}
              onChange={(e) => update({ baseUrl: e.target.value })}
              placeholder="https://api.openai.com/v1"
              spellCheck={false}
            />
          </label>
          <label className="block">
            <span className="label">Model</span>
            <input
              className="input font-mono text-[11.5px]"
              value={settings.model}
              onChange={(e) => update({ model: e.target.value })}
              placeholder="gpt-4o-mini"
              spellCheck={false}
            />
          </label>
        </div>

        <label className="block">
          <span className="label">
            API key {settings.provider === 'ollama' && <span className="text-muted">(optional)</span>}
          </span>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                className="input pr-9 font-mono text-[11.5px]"
                type={showKey ? 'text' : 'password'}
                value={settings.apiKey}
                onChange={(e) => update({ apiKey: e.target.value })}
                placeholder={settings.provider === 'ollama' ? 'not needed for local Ollama' : 'sk-…'}
                spellCheck={false}
                autoComplete="off"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted hover:text-ink"
                aria-label={showKey ? 'Hide key' : 'Show key'}
              >
                {showKey ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            <button
              className="btn btn-soft flex-none"
              onClick={() => void test()}
              disabled={status === 'testing' || !settings.baseUrl || !settings.model}
            >
              {status === 'testing' ? (
                <Loader2 size={14} className="spin" />
              ) : (
                <Wifi size={14} />
              )}
              Test
            </button>
          </div>
        </label>

        {status !== 'idle' && (
          <div
            className={cn(
              'flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px] leading-relaxed',
              status === 'ok'
                ? 'border-[#c7e3c9] bg-[#f0f8f0] text-[#2f6b3c]'
                : status === 'error'
                  ? 'border-rose/25 bg-rose-soft text-[#8f1734]'
                  : 'border-line bg-paper text-muted',
            )}
          >
            {status === 'ok' ? (
              <Check size={13} className="mt-0.5 flex-none" />
            ) : status === 'testing' ? (
              <Loader2 size={13} className="mt-0.5 flex-none spin" />
            ) : (
              <span className="mt-0.5 flex-none">!</span>
            )}
            <span className="min-w-0 break-words">
              {status === 'testing' ? 'Testing the connection…' : message}
            </span>
          </div>
        )}

        <div className="rounded-xl border border-line p-3">
          <p className="text-[11.5px] font-semibold">Free forever, even without a key</p>
          <ul className="mt-1.5 space-y-1 text-[10.5px] leading-relaxed text-muted">
            <li>• Built-in copy engine writes 3 angles offline.</li>
            <li>• AI backgrounds use Pollinations (no account needed).</li>
            <li>• Your designs never leave this browser.</li>
          </ul>
        </div>
      </div>
    </Modal>
  )
}
