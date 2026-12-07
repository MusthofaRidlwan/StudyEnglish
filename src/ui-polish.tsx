import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from './components'
import type { ToastDetail } from './lib'

/* ---------- Count-up number ---------- */
export function AnimatedNumber({ value, duration = 900 }: { value: number; duration?: number }) {
  const [shown, setShown] = useState(0)
  const from = useRef(0)
  useEffect(() => {
    const start = performance.now()
    const a = from.current
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setShown(Math.round(a + (value - a) * eased))
      if (p < 1) raf = requestAnimationFrame(tick)
      else from.current = value
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return <span className="tabular-nums">{shown}</span>
}

/* ---------- Confetti ---------- */
const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6']
export function Confetti({ count = 36 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        dx: `${(Math.random() - 0.5) * 160}px`,
        rot: `${(Math.random() - 0.5) * 900}deg`,
        delay: Math.random() * 0.25,
        size: 6 + Math.random() * 6,
        color: COLORS[i % COLORS.length],
        round: Math.random() > 0.6,
      })),
    [count]
  )
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className={`absolute top-0 animate-confetti ${p.round ? 'rounded-full' : 'rounded-[2px]'}`}
          style={{
            left: `${p.left}%`, width: p.size, height: p.size * (p.round ? 1 : 1.6), background: p.color,
            animationDelay: `${p.delay}s`, ['--dx' as string]: p.dx, ['--rot' as string]: p.rot,
          }}
        />
      ))}
    </div>
  )
}

/* ---------- Toasts ---------- */
interface ToastItem extends ToastDetail { id: number; leaving?: boolean }
let nextId = 1

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [confetti, setConfetti] = useState(0)

  useEffect(() => {
    const remove = (id: number) => {
      setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)))
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 260)
    }
    const onToast = (e: Event) => {
      const d = (e as CustomEvent<ToastDetail>).detail
      const id = nextId++
      setToasts((t) => [...t.slice(-2), { ...d, id }])
      window.setTimeout(() => remove(id), d.type === 'reward' ? 3400 : 2400)
      if (d.type === 'reward') {
        setConfetti(id)
        window.setTimeout(() => setConfetti((c) => (c === id ? 0 : c)), 2200)
      }
    }
    window.addEventListener('app-toast', onToast)
    return () => window.removeEventListener('app-toast', onToast)
  }, [])

  const dismiss = (id: number) => {
    setToasts((t) => t.map((x) => (x.id === id ? { ...x, leaving: true } : x)))
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 260)
  }

  const look = (t: ToastDetail['type']) =>
    t === 'reward' ? { bg: 'from-amber-400 to-orange-500', icon: 'star' as const }
    : t === 'success' ? { bg: 'from-emerald-400 to-emerald-600', icon: 'check' as const }
    : t === 'error' ? { bg: 'from-rose-400 to-rose-600', icon: 'x' as const }
    : { bg: 'from-indigo-400 to-indigo-600', icon: 'info' as const }

  return (
    <>
      {children}
      {confetti > 0 && <Confetti key={confetti} />}
      <div aria-live="polite" className="fixed top-0 inset-x-0 z-[80] px-3 pt-[calc(env(safe-area-inset-top,0px)+0.5rem)] pointer-events-none flex flex-col items-center gap-2">
        {toasts.map((t) => {
          const l = look(t.type)
          return (
            <button
              key={t.id}
              onClick={() => dismiss(t.id)}
              className={`pointer-events-auto w-full max-w-sm flex items-center gap-3 rounded-2xl bg-white/95 backdrop-blur-xl border border-slate-200/70 shadow-card p-3 text-left ${t.leaving ? 'animate-toast-out' : 'animate-toast-in'}`}
            >
              <span className={`w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br ${l.bg} text-white flex items-center justify-center`}>
                <Icon name={l.icon} className="w-5 h-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold text-slate-900 leading-tight">{t.title}</span>
                {t.message && <span className="block text-xs text-slate-500 mt-0.5 truncate">{t.message}</span>}
              </span>
            </button>
          )
        })}
      </div>
    </>
  )
}
