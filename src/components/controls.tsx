import { useEffect, useId, useState, type ReactNode } from 'react'
import { Check, Minus, Plus } from 'lucide-react'
import { cn } from '../lib/utils'
import { PALETTE } from '../data/palettes'

export function Field({
  label,
  children,
  hint,
  action,
}: {
  label?: string
  children: ReactNode
  hint?: string
  action?: ReactNode
}) {
  return (
    <div>
      {(label || action) && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          {label ? <span className="label mb-0">{label}</span> : <span />}
          {action}
        </div>
      )}
      {children}
      {hint && <p className="hint mt-1.5">{hint}</p>}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T
  options: Array<{ value: T; label?: string; icon?: ReactNode; title?: string }>
  onChange: (value: T) => void
  className?: string
}) {
  return (
    <div className={cn('seg', className)}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          title={opt.title ?? opt.label}
          className={cn('seg-btn', value === opt.value && 'is-active')}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon}
          {opt.label && <span>{opt.label}</span>}
        </button>
      ))}
    </div>
  )
}

export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  suffix = '',
  onChange,
  onStart,
  format,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  suffix?: string
  onChange: (value: number) => void
  onStart?: () => void
  format?: (value: number) => string
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="label mb-0">{label}</span>
        <span className="rounded-md bg-paper px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-ink-soft">
          {format ? format(value) : value}
          {suffix}
        </span>
      </div>
      <input
        type="range"
        className="slider"
        min={min}
        max={max}
        step={step}
        value={value}
        onPointerDown={onStart}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  )
}

export function NumberField({
  label,
  value,
  onChange,
  min = -10000,
  max = 10000,
  step = 1,
  suffix,
  onStart,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  suffix?: string
  onStart?: () => void
}) {
  const [draft, setDraft] = useState(String(Math.round(value * 10) / 10))
  useEffect(() => setDraft(String(Math.round(value * 10) / 10)), [value])
  const commit = () => {
    const parsed = Number.parseFloat(draft)
    if (Number.isFinite(parsed)) {
      onChange(Math.min(max, Math.max(min, parsed)))
    } else {
      setDraft(String(value))
    }
  }
  return (
    <label className="block">
      <span className="label">{label}</span>
      <div className="flex h-9 items-center rounded-[9px] border border-line bg-white focus-within:border-rose focus-within:ring-[3px] focus-within:ring-rose/10">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          className="grid h-full w-8 place-items-center text-muted hover:text-ink"
          onClick={() => {
            onStart?.()
            onChange(Math.min(max, Math.max(min, value - step)))
          }}
        >
          <Minus size={12} />
        </button>
        <input
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-center text-[12.5px] font-medium tabular-nums outline-none"
          value={draft}
          onFocus={onStart}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          }}
        />
        <button
          type="button"
          aria-label={`Increase ${label}`}
          className="grid h-full w-8 place-items-center text-muted hover:text-ink"
          onClick={() => {
            onStart?.()
            onChange(Math.min(max, Math.max(min, value + step)))
          }}
        >
          <Plus size={12} />
        </button>
      </div>
      {suffix && <span className="sr-only">{suffix}</span>}
    </label>
  )
}

function normalizeHex(input: string): string | null {
  let v = input.trim().replace(/^#/, '')
  if (/^[0-9a-fA-F]{3}$/.test(v)) {
    v = v
      .split('')
      .map((c) => c + c)
      .join('')
  }
  if (!/^[0-9a-fA-F]{6}$/.test(v)) return null
  return `#${v.toLowerCase()}`
}

export function ColorField({
  label,
  value,
  onChange,
  onStart,
  swatches = PALETTE.slice(0, 16),
  allowNone = false,
  note,
}: {
  label?: string
  value: string
  onChange: (value: string) => void
  onStart?: () => void
  swatches?: Array<{ name: string; value: string }>
  allowNone?: boolean
  note?: string
}) {
  const [draft, setDraft] = useState(value)
  const inputId = useId()
  useEffect(() => setDraft(value), [value])
  const commit = () => {
    const hex = normalizeHex(draft)
    if (hex) onChange(hex)
    else setDraft(value)
  }
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between">
          <span className="label mb-0">{label}</span>
          <span className="text-[10px] uppercase tracking-wide text-muted">{note}</span>
        </div>
      )}
      <div className="flex items-center gap-2">
        <div className="color-input-wrap" title="Pick a custom color">
          <input
            type="color"
            value={normalizeHex(value) ?? '#000000'}
            onFocus={onStart}
            onChange={(e) => onChange(e.target.value)}
            aria-label={label ?? 'Color'}
          />
        </div>
        <input
          id={inputId}
          className="input h-9 flex-1 font-mono text-[12px] uppercase"
          value={draft}
          onFocus={onStart}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
          }}
          spellCheck={false}
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {allowNone && (
          <button
            type="button"
            title="No fill"
            onClick={() => onChange('transparent')}
            className={cn(
              'swatch relative overflow-hidden !bg-white',
              value === 'transparent' && 'is-active',
            )}
          >
            <span className="absolute left-1/2 top-1/2 h-[1px] w-6 -translate-x-1/2 rotate-45 bg-rose" />
          </button>
        )}
        {swatches.map((s) => (
          <button
            key={s.value}
            type="button"
            title={s.name}
            onClick={() => {
              onStart?.()
              onChange(s.value)
            }}
            className={cn('swatch', value.toLowerCase() === s.value.toLowerCase() && 'is-active')}
            style={{ background: s.value }}
          />
        ))}
      </div>
    </div>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  description?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 text-left"
    >
      <span>
        <span className="block text-[12.5px] font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[11px] leading-snug text-muted">{description}</span>}
      </span>
      <span
        className={cn(
          'relative h-[20px] w-[34px] flex-none rounded-full transition-colors',
          checked ? 'bg-ink' : 'bg-[#dfd8cc]',
        )}
      >
        <span
          className={cn(
            'absolute top-[2px] h-4 w-4 rounded-full bg-white shadow-sm transition-all',
            checked ? 'left-[16px]' : 'left-[2px]',
          )}
        />
      </span>
    </button>
  )
}

export function CheckRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        className="check"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="text-[12.5px] text-ink-soft">{label}</span>
    </label>
  )
}

export function SwatchButton({
  color,
  active,
  label,
  onClick,
}: {
  color: string
  active?: boolean
  label?: string
  onClick: () => void
}) {
  return (
    <button type="button" onClick={onClick} title={label ?? color} className="group flex flex-col items-center gap-1">
      <span
        className={cn('swatch', active && 'is-active')}
        style={{ background: color, width: 26, height: 26 }}
      />
      {label && <span className="max-w-[42px] truncate text-[9px] text-muted">{label}</span>}
    </button>
  )
}

export function CheckIcon({ show }: { show: boolean }) {
  if (!show) return null
  return <Check size={12} strokeWidth={3} />
}
