import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '../lib/utils'

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  size = 'md',
}: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: string
  icon?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const width =
    size === 'sm'
      ? 'max-w-md'
      : size === 'lg'
        ? 'max-w-3xl'
        : size === 'xl'
          ? 'max-w-5xl'
          : size === '2xl'
            ? 'max-w-7xl'
            : 'max-w-xl'

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-[#1b1723]/45 backdrop-blur-[3px]"
        onClick={onClose}
      />
      <div
        className={cn(
          'pop-in relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-2xl border border-white/50 bg-white shadow-[0_40px_120px_-30px_rgba(27,23,35,.6)]',
          width,
        )}
      >
        <div className="flex items-start gap-3 border-b border-line px-5 py-4">
          {icon && (
            <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-paper">{icon}</span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-[16px] font-bold tracking-tight">{title}</h2>
            {subtitle && <p className="mt-0.5 text-[12px] leading-snug text-muted">{subtitle}</p>}
          </div>
          <button className="icon-btn !h-8 !w-8 flex-none" onClick={onClose} aria-label="Close">
            <X size={16} />
          </button>
        </div>
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-line bg-paper/40 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}
