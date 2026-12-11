import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { IconCheck, IconClose } from './icons.jsx'

const ToastContext = createContext(null)

const TONES = {
  success: 'border-mint-400/30 bg-mint-500/10 text-mint-200',
  error: 'border-rose-400/30 bg-rose-500/10 text-rose-200',
  info: 'border-white/15 bg-white/[0.06] text-slate-100',
}

/** Small stack of messages in the corner; every page reports through it. */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const push = useCallback(
    (message, tone = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
      setToasts((current) => [...current, { id, message, tone }])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      push,
      success: (message) => push(message, 'success'),
      error: (message) => push(message, 'error'),
    }),
    [push],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm shadow-card backdrop-blur-md animate-pop-in ${TONES[toast.tone] ?? TONES.info}`}
          >
            {toast.tone === 'success' ? (
              <IconCheck className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            )}
            <p className="flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="rounded-md p-1 text-white/60 transition hover:bg-white/10"
              aria-label="Dismiss"
            >
              <IconClose className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside a ToastProvider')
  return context
}
