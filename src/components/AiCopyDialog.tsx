import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Check,
  ClipboardCopy,
  Loader2,
  Sparkles,
  TriangleAlert,
  Wand2,
} from 'lucide-react'
import type { PinCopy } from '../types'
import { FORMATS, GOALS, TONES } from '../data/presets'
import type { Format, Goal, Tone } from '../lib/copy'
import { aiEnabled } from '../lib/ai'
import { captionText } from '../lib/export'
import { copyText } from '../lib/utils'
import { useCopy } from '../store/copy'
import { useEditor } from '../store/editor'
import { useSettings } from '../store/settings'
import { useToast } from '../store/toast'
import { Modal } from './Modal'
import { Segmented } from './controls'

function ResultCard({
  copy,
  index,
  applied,
  onApply,
  onCopy,
}: {
  copy: PinCopy
  index: number
  applied: boolean
  onApply: () => void
  onCopy: () => void
}) {
  return (
    <article className="fade-up flex flex-col rounded-xl border border-line bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex max-w-full truncate rounded-full bg-paper px-2 py-0.5 text-[9px] font-bold tracking-[0.08em] text-ink-soft uppercase">
          {copy.kicker}
        </span>
        <span className="font-mono text-[10px] text-muted">0{index + 1}</span>
      </div>
      <h3 className="mt-2.5 text-[19px] font-bold leading-[1.12] tracking-tight whitespace-pre-line text-ink">
        {copy.title}
      </h3>
      <p className="mt-1.5 text-[11.5px] leading-relaxed text-ink-soft">{copy.subtitle}</p>
      <p className="mt-2 text-[11px] font-bold text-rose">{copy.cta}</p>
      <p className="mt-2 line-clamp-3 border-t border-line pt-2 text-[10.5px] leading-relaxed text-muted">
        {copy.description}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {copy.hashtags.slice(0, 5).map((tag) => (
          <span key={tag} className="rounded bg-paper px-1.5 py-0.5 text-[9px] text-muted">
            {tag}
          </span>
        ))}
      </div>
      <div className="mt-auto flex gap-2 pt-3">
        <button
          className={applied ? 'btn btn-sm flex-1 border border-[#c7e3c9] bg-[#f0f8f0] text-[#2f6b3c]' : 'btn btn-dark btn-sm flex-1'}
          onClick={onApply}
        >
          {applied ? <Check size={12} /> : <ArrowRight size={12} />}
          {applied ? 'Applied' : 'Use this copy'}
        </button>
        <button className="btn btn-soft btn-sm !px-2.5" onClick={onCopy} title="Copy caption">
          <ClipboardCopy size={12} />
        </button>
      </div>
    </article>
  )
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-line bg-white p-3.5">
      <div className="shimmer h-3 w-20 rounded bg-paper" />
      <div className="shimmer mt-3 h-5 w-4/5 rounded bg-paper" />
      <div className="shimmer mt-1.5 h-5 w-3/5 rounded bg-paper" />
      <div className="shimmer mt-3 h-3 w-full rounded bg-paper" />
      <div className="shimmer mt-1.5 h-3 w-5/6 rounded bg-paper" />
      <div className="shimmer mt-3 h-8 w-full rounded bg-paper" />
    </div>
  )
}

export function AiCopyDialog() {
  const open = useEditor((s) => s.copyDialogOpen)
  const setOpen = useEditor((s) => s.setCopyDialogOpen)
  const input = useCopy((s) => s.input)
  const setInput = useCopy((s) => s.setInput)
  const results = useCopy((s) => s.results)
  const source = useCopy((s) => s.source)
  const loading = useCopy((s) => s.loading)
  const error = useCopy((s) => s.error)
  const settings = useSettings((s) => s.settings)
  const push = useToast((s) => s.push)
  const [applied, setApplied] = useState<number | null>(null)

  useEffect(() => {
    setApplied(null)
  }, [results])

  useEffect(() => {
    if (!open) setApplied(null)
  }, [open])

  const sourceLabel =
    source === 'ai'
      ? `Your model · ${settings.model}`
      : source === 'fallback'
        ? 'Built-in fallback'
        : source === 'local'
          ? 'Built-in generator · free'
          : aiEnabled(settings)
            ? 'Your model is connected'
            : 'Built-in generator · free'

  const apply = (copy: PinCopy, index: number) => {
    useEditor.getState().applyGeneratedCopy(copy)
    setApplied(index)
    push('Copy applied to your pin — caption saved for export', 'success')
  }

  const copyCaption = async (copy: PinCopy) => {
    if (await copyText(captionText(copy))) {
      push('Caption + hashtags copied', 'success')
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => setOpen(false)}
      title="AI copy studio"
      subtitle="Three angles for your pin, ready to apply in one click."
      icon={<Sparkles size={17} className="text-violet" />}
      size="xl"
      footer={
        <div className="flex items-center justify-between gap-3">
          <span className="hidden items-center gap-1 text-[10.5px] text-muted sm:flex">
            <Wand2 size={11} /> {sourceLabel}
          </span>
          <div className="flex flex-1 justify-end gap-2">
            <button className="btn btn-soft" onClick={() => setOpen(false)}>
              Close
            </button>
            <button
              className="btn btn-primary"
              onClick={() => void useCopy.getState().generate()}
              disabled={loading}
            >
              {loading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
              {results ? 'Regenerate' : 'Generate 3 versions'}
            </button>
          </div>
        </div>
      }
    >
      <div className="grid gap-5 px-5 py-5 md:grid-cols-[280px_1fr]">
        <div className="space-y-3">
          <div>
            <span className="label">Topic</span>
            <textarea
              className="input"
              rows={3}
              value={input.topic}
              onChange={(e) => setInput({ topic: e.target.value })}
              placeholder="e.g. easy sourdough for beginners"
            />
          </div>
          <div>
            <span className="label">Audience (optional)</span>
            <input
              className="input"
              value={input.audience}
              onChange={(e) => setInput({ audience: e.target.value })}
              placeholder="busy moms, new bloggers…"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="label">Tone</span>
              <select
                className="select"
                value={input.tone}
                onChange={(e) => setInput({ tone: e.target.value as Tone })}
              >
                {TONES.map((tone) => (
                  <option key={tone.id} value={tone.id}>
                    {tone.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Goal</span>
              <select
                className="select"
                value={input.goal}
                onChange={(e) => setInput({ goal: e.target.value as Goal })}
              >
                {GOALS.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <span className="label">Format</span>
            <Segmented
              value={input.format}
              onChange={(format: Format) => setInput({ format })}
              options={FORMATS.slice(0, 4).map((f) => ({ value: f.id, label: f.label }))}
            />
          </div>
          <button
            className="btn btn-primary w-full"
            onClick={() => void useCopy.getState().generate()}
            disabled={loading}
          >
            {loading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
            {loading ? 'Writing…' : 'Write my copy'}
          </button>
          <p className="text-[10px] leading-relaxed text-muted">
            {aiEnabled(settings)
              ? `Using ${settings.model} via your connected provider.`
              : 'Using the built-in generator. No account or key required.'}
          </p>
          <button
            className="flex items-center gap-1 text-[10.5px] font-semibold text-ink underline decoration-line-strong underline-offset-2"
            onClick={() => useSettings.getState().setSettingsOpen(true)}
          >
            <Sparkles size={11} className="text-violet" /> Connect your own model
          </button>
        </div>

        <div className="min-w-0">
          {error && (
            <div className="mb-3 flex items-start gap-2 rounded-lg border border-[#efd9a7] bg-[#fff8e6] px-3 py-2 text-[11px] leading-relaxed text-[#7a5b00]">
              <TriangleAlert size={13} className="mt-0.5 flex-none" />
              <span className="min-w-0">
                {error}
                {source === 'fallback' && ' The built-in generator filled in below.'}
              </span>
            </div>
          )}

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : results ? (
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((copy, index) => (
                <ResultCard
                  key={`${copy.title}-${index}`}
                  copy={copy}
                  index={index}
                  applied={applied === index}
                  onApply={() => apply(copy, index)}
                  onCopy={() => void copyCaption(copy)}
                />
              ))}
            </div>
          ) : (
            <div className="flex h-full min-h-[260px] flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-paper/40 px-6 py-10 text-center">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-white shadow-sm">
                <Sparkles size={19} className="text-violet" />
              </span>
              <p className="mt-3 text-[13px] font-bold">Three angles, one click away</p>
              <p className="mt-1 max-w-[320px] text-[11.5px] leading-relaxed text-muted">
                Add a topic on the left. You'll get a kicker, headline, subtitle, CTA, keyword-rich
                description and hashtags — all matched to your tone and goal.
              </p>
              <button
                className="btn btn-dark mt-3"
                onClick={() => void useCopy.getState().generate()}
              >
                <Sparkles size={14} /> Generate copy
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
