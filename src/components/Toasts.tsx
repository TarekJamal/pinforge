import { AlertCircle, CheckCircle2, Sparkles, X } from 'lucide-react'
import { useToast } from '../store/toast'

export function Toasts() {
  const toasts = useToast((s) => s.toasts)
  const remove = useToast((s) => s.remove)
  if (toasts.length === 0) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[120] flex flex-col items-center gap-2 px-4 sm:bottom-6">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="toast pointer-events-auto flex max-w-md items-center gap-2.5 rounded-xl border border-white/10 bg-ink px-3.5 py-2.5 text-[12px] font-medium text-cream shadow-[0_16px_40px_-16px_rgba(27,23,35,.7)]"
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 size={15} className="flex-none text-lime" />
          ) : toast.tone === 'error' ? (
            <AlertCircle size={15} className="flex-none text-rose" />
          ) : (
            <Sparkles size={15} className="flex-none text-lime" />
          )}
          <span className="min-w-0 flex-1 leading-snug">{toast.message}</span>
          <button
            className="flex-none text-cream/50 hover:text-cream"
            onClick={() => remove(toast.id)}
            aria-label="Dismiss"
          >
            <X size={13} />
          </button>
        </div>
      ))}
    </div>
  )
}
