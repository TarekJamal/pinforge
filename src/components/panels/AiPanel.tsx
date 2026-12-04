import { memo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  KeyRound,
  Loader2,
  Palette,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react'
import { AI_BG_PROMPTS, AI_BG_STYLES, FORMATS, GOALS, TONES } from '../../data/presets'
import type { Format, Goal, Tone } from '../../lib/copy'
import { aiEnabled, generateAiBackground } from '../../lib/ai'
import { useCopy } from '../../store/copy'
import { useEditor } from '../../store/editor'
import { useSettings } from '../../store/settings'
import { useToast } from '../../store/toast'
import { copyText } from '../../lib/utils'

export const AiPanel = memo(function AiPanel() {
  const input = useCopy((s) => s.input)
  const setInput = useCopy((s) => s.setInput)
  const loading = useCopy((s) => s.loading)
  const settings = useSettings((s) => s.settings)
  const caption = useEditor((s) => s.doc.caption)
  const push = useToast((s) => s.push)
  const [bgPrompt, setBgPrompt] = useState('sunlit linen table with a coffee cup and eucalyptus')
  const [bgStyle, setBgStyle] = useState<string>(AI_BG_STYLES[0].id)
  const [bgBusy, setBgBusy] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const connected = aiEnabled(settings)

  const generateCopy = () => {
    useEditor.getState().setCopyDialogOpen(true)
    void useCopy.getState().generate()
  }

  const generateBackground = async () => {
    if (!bgPrompt.trim()) {
      push('Describe the background you want first', 'error')
      return
    }
    const style = AI_BG_STYLES.find((s) => s.id === bgStyle) ?? AI_BG_STYLES[0]
    const controller = new AbortController()
    abortRef.current = controller
    setBgBusy(true)
    useEditor.getState().setBgLoading(true, 'Painting your AI background…')
    try {
      const doc = useEditor.getState().doc
      const src = await generateAiBackground(
        {
          prompt: bgPrompt,
          styleModifier: style.modifier,
          width: doc.width,
          height: doc.height,
        },
        controller.signal,
      )
      useEditor.getState().setBackground({
        kind: 'image',
        src,
        overlay: '#0f0b14',
        overlayOpacity: 0.22,
      })
      push('Background generated and applied', 'success')
    } catch (err) {
      if (!controller.signal.aborted) {
        push(err instanceof Error ? err.message : 'The background could not be generated.', 'error')
      }
    } finally {
      setBgBusy(false)
      useEditor.getState().setBgLoading(false)
      abortRef.current = null
    }
  }

  const flash = (key: string) => {
    setCopied(key)
    setTimeout(() => setCopied(null), 1600)
  }

  const copyCaption = async () => {
    if (!caption) return
    const text = `${caption.description}\n\n${caption.hashtags.join(' ')}`
    if (await copyText(text)) {
      flash('caption')
      push('Caption + hashtags copied', 'success')
    }
  }

  const copyHashtags = async () => {
    if (!caption) return
    if (await copyText(caption.hashtags.join(' '))) {
      flash('tags')
      push('Hashtags copied', 'success')
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-line px-4 pt-4 pb-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg sparkle-gradient text-white">
            <Sparkles size={15} />
          </span>
          <h2 className="text-[15px] font-bold tracking-tight">AI Studio</h2>
          <span className="ml-auto rounded-full bg-lime px-2 py-0.5 text-[9px] font-bold tracking-wide text-ink">
            FREE
          </span>
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-muted">
          Words and backdrops, minus the blank-page spiral.
        </p>
      </div>

      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 pb-8">
        <div className="mt-3 overflow-hidden rounded-2xl border border-line">
          <div className="sparkle-gradient px-4 py-3.5 text-white">
            <p className="text-[10px] font-bold tracking-[0.14em] uppercase opacity-80">Pin copy</p>
            <p className="mt-1 text-[15px] font-bold leading-snug">
              Headlines, captions & hashtags in one go.
            </p>
          </div>
          <div className="space-y-3 bg-white p-3.5">
            <label className="block">
              <span className="label">What is the pin about?</span>
              <textarea
                className="input"
                rows={2}
                value={input.topic}
                onChange={(e) => setInput({ topic: e.target.value })}
                placeholder="e.g. easy sourdough for beginners"
              />
            </label>
            <label className="block">
              <span className="label">Who is it for? (optional)</span>
              <input
                className="input"
                value={input.audience}
                onChange={(e) => setInput({ audience: e.target.value })}
                placeholder="busy moms, new bloggers…"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="label">Tone</span>
                <select
                  className="select"
                  value={input.tone}
                  onChange={(e) => setInput({ tone: e.target.value as Tone })}
                >
                  {TONES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="label">Goal</span>
                <select
                  className="select"
                  value={input.goal}
                  onChange={(e) => setInput({ goal: e.target.value as Goal })}
                >
                  {GOALS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="label">Format</span>
              <select
                className="select"
                value={input.format}
                onChange={(e) => setInput({ format: e.target.value as Format })}
              >
                {FORMATS.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.label}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary w-full" onClick={generateCopy} disabled={loading}>
              {loading ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
              {loading ? 'Writing…' : 'Generate 3 versions'}
            </button>
            <button
              className="flex w-full items-center justify-center gap-1.5 text-[11px] font-semibold text-muted hover:text-ink"
              onClick={() => useSettings.getState().setSettingsOpen(true)}
            >
              <KeyRound size={12} />
              {connected ? `Using ${settings.model}` : 'Add an API key for GPT-quality copy'}
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-white p-3.5">
          <div className="flex items-center gap-2">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-violet-soft text-violet">
              <Palette size={13} />
            </span>
            <p className="text-[12.5px] font-bold">AI background</p>
            <span className="ml-auto text-[9px] font-semibold tracking-wide text-muted uppercase">
              no key needed
            </span>
          </div>
          <label className="mt-2.5 block">
            <span className="label">Describe the scene</span>
            <textarea
              className="input"
              rows={3}
              value={bgPrompt}
              onChange={(e) => setBgPrompt(e.target.value)}
              placeholder="warm minimal desk with coffee…"
            />
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {AI_BG_PROMPTS.slice(0, 4).map((prompt) => (
              <button
                key={prompt}
                onClick={() => setBgPrompt(prompt)}
                className="max-w-full truncate rounded-full border border-line bg-paper/60 px-2 py-1 text-[10px] text-muted transition-colors hover:border-ink hover:text-ink"
              >
                {prompt}
              </button>
            ))}
          </div>
          <p className="label mt-3">Style</p>
          <div className="flex flex-wrap gap-1.5">
            {AI_BG_STYLES.map((style) => (
              <button
                key={style.id}
                onClick={() => setBgStyle(style.id)}
                className={
                  'rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-colors ' +
                  (bgStyle === style.id
                    ? 'border-ink bg-ink text-cream'
                    : 'border-line bg-white text-muted hover:border-line-strong hover:text-ink')
                }
              >
                {style.label}
              </button>
            ))}
          </div>
          <div className="mt-3 flex gap-2">
            <button
              className="btn btn-dark flex-1"
              onClick={() => void generateBackground()}
              disabled={bgBusy}
            >
              {bgBusy ? <Loader2 size={15} className="spin" /> : <Wand2 size={15} />}
              {bgBusy ? 'Painting…' : 'Generate background'}
            </button>
            {bgBusy && (
              <button
                className="btn btn-soft"
                onClick={() => abortRef.current?.abort()}
                title="Cancel"
              >
                <X size={15} />
              </button>
            )}
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted">
            Free AI images via Pollinations. No account, no key. Free slots are limited — about
            one image every 45 seconds.
          </p>
        </div>

        {caption && (
          <div className="mt-4 rounded-2xl border border-line bg-white p-3.5">
            <div className="flex items-center gap-2">
              <span className="grid h-6 w-6 place-items-center rounded-md bg-mint text-[#2f6b4c]">
                <Check size={13} />
              </span>
              <p className="text-[12.5px] font-bold">Saved caption</p>
            </div>
            <p className="mt-2 line-clamp-4 text-[11.5px] leading-relaxed text-ink-soft">
              {caption.description}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {caption.hashtags.slice(0, 6).map((tag) => (
                <span key={tag} className="rounded bg-paper px-1.5 py-0.5 text-[9.5px] text-muted">
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button className="btn btn-soft btn-sm" onClick={() => void copyCaption()}>
                {copied === 'caption' ? <Check size={12} /> : <ClipboardCopy size={12} />}
                Caption
              </button>
              <button className="btn btn-soft btn-sm" onClick={() => void copyHashtags()}>
                {copied === 'tags' ? <Check size={12} /> : <ClipboardCopy size={12} />}
                Hashtags
              </button>
            </div>
            <button
              className="mt-2 flex w-full items-center justify-center gap-1 text-[11px] font-semibold text-muted hover:text-ink"
              onClick={() => useEditor.getState().setCopyDialogOpen(true)}
            >
              Open copy studio <ArrowRight size={12} />
            </button>
          </div>
        )}

        <div className="mt-4 rounded-xl border border-line bg-paper/60 p-3">
          <p className="text-[11px] font-semibold text-ink">Built-in generator</p>
          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
            Copy generation works offline with no key. Add an OpenAI-compatible key to use your own
            model instead.
          </p>
          <button
            className="mt-2 flex items-center gap-1 text-[10.5px] font-semibold text-ink underline decoration-line-strong underline-offset-2"
            onClick={() => useSettings.getState().setSettingsOpen(true)}
          >
            <KeyRound size={11} /> AI settings
          </button>
        </div>
      </div>
    </div>
  )
})
