import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { navigate } from './router'
import { haptic, makeUtterance, speakableText, speechSupported, stagger } from './lib'

/* ============================== Icons ============================== */
export type IconName =
  | 'home' | 'learn' | 'trophy' | 'chart' | 'user' | 'headphones' | 'mic' | 'cards' | 'wave' | 'play' | 'pause' | 'stop'
  | 'replay' | 'check' | 'right' | 'left' | 'star' | 'flame' | 'volume' | 'search' | 'x' | 'sparkles' | 'award'
  | 'clock' | 'globe' | 'lock' | 'speak' | 'arrow-left' | 'info' | 'send' | 'plus' | 'trash' | 'calendar' | 'eye'

/**
 * Icons are ALWAYS sized: a default of 20px (w-5 h-5) is applied unless the caller passes its own w-/h-/size- class,
 * and explicit width/height attributes act as a last-resort fallback. (Previously a custom className such as
 * "text-slate-400" replaced the default size and the SVG stretched to fill the whole row.)
 */
export function Icon({ name, className = '' }: { name: IconName; className?: string }) {
  const sized = /(^|\s)(w|h|size)-/.test(className)
  const p = {
    className: `shrink-0 ${sized ? '' : 'w-5 h-5'} ${className}`.trim(),
    width: 20,
    height: 20,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'home': return <svg {...p}><path d="M3 10.5 12 3l9 7.5" /><path d="M5 9.5V21h14V9.5" /><path d="M9 21v-6h6v6" /></svg>
    case 'learn': return <svg {...p}><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z" /><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /></svg>
    case 'trophy': return <svg {...p}><path d="M8 4h8v4a4 4 0 0 1-8 0z" /><path d="M8 6H5a3 3 0 0 0 3 3" /><path d="M16 6h3a3 3 0 0 1-3 3" /><path d="M12 12v5" /><path d="M8 21h8" /><path d="M9 21v-2h6v2" /></svg>
    case 'chart': return <svg {...p}><path d="M4 20V10" /><path d="M10 20V4" /><path d="M16 20v-7" /><path d="M22 20H2" /></svg>
    case 'user': return <svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></svg>
    case 'headphones': return <svg {...p}><path d="M3 14v-2a9 9 0 0 1 18 0v2" /><rect x="3" y="14" width="4" height="7" rx="2" /><rect x="17" y="14" width="4" height="7" rx="2" /></svg>
    case 'mic': return <svg {...p}><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v4" /><path d="M8 22h8" /></svg>
    case 'cards': return <svg {...p}><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
    case 'wave': return <svg {...p}><path d="M2 12h2l2-7 3 14 3-11 2 7 2-3h6" /></svg>
    case 'play': return <svg {...p}><path d="M7 4l13 8-13 8z" fill="currentColor" /></svg>
    case 'pause': return <svg {...p}><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor" /><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor" /></svg>
    case 'stop': return <svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" /></svg>
    case 'replay': return <svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /></svg>
    case 'check': return <svg {...p}><path d="M4 12l5 5L20 6" /></svg>
    case 'right': return <svg {...p}><path d="M9 6l6 6-6 6" /></svg>
    case 'left': return <svg {...p}><path d="M15 6l-6 6 6 6" /></svg>
    case 'star': return <svg {...p}><path d="M12 3l2.6 5.6 6.1.8-4.5 4.3 1.2 6-5.4-3-5.4 3 1.2-6L3.3 9.4l6.1-.8z" /></svg>
    case 'flame': return <svg {...p}><path d="M12 2s5 4 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 1-6 1-8z" /></svg>
    case 'volume': return <svg {...p}><path d="M4 9v6h4l5 4V5L8 9z" /><path d="M17 8a5 5 0 0 1 0 8" /></svg>
    case 'search': return <svg {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
    case 'x': return <svg {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
    case 'sparkles': return <svg {...p}><path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z" /><path d="M19 14l.8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8z" /></svg>
    case 'award': return <svg {...p}><circle cx="12" cy="9" r="6" /><path d="M8 14l-2 7 6-3 6 3-2-7" /></svg>
    case 'clock': return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
    case 'globe': return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c3 3 3 15 0 18" /><path d="M12 3c-3 3-3 15 0 18" /></svg>
    case 'lock': return <svg {...p}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
    case 'speak': return <svg {...p}><path d="M4 5h16v11H8l-4 4z" /></svg>
    case 'arrow-left': return <svg {...p}><path d="M19 12H5" /><path d="M12 19l-7-7 7-7" /></svg>
    case 'info': return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></svg>
    case 'send': return <svg {...p}><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4z" /></svg>
    case 'plus': return <svg {...p}><path d="M12 5v14M5 12h14" /></svg>
    case 'trash': return <svg {...p}><path d="M4 7h16" /><path d="M9 7V4h6v3" /><path d="M6 7l1 13h10l1-13" /></svg>
    case 'calendar': return <svg {...p}><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18" /><path d="M8 3v4M16 3v4" /></svg>
    case 'eye': return <svg {...p}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
    default: return null
  }
}

/* ============================== Tones ============================== */
export type Tone = 'indigo' | 'sky' | 'rose' | 'emerald' | 'violet' | 'amber' | 'slate'
const TONE_SOFT: Record<Tone, string> = {
  indigo: 'bg-indigo-50 text-indigo-600',
  sky: 'bg-sky-50 text-sky-600',
  rose: 'bg-rose-50 text-rose-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  violet: 'bg-violet-50 text-violet-600',
  amber: 'bg-amber-50 text-amber-600',
  slate: 'bg-slate-100 text-slate-600',
}
const TONE_BAR: Record<Tone, string> = {
  indigo: 'from-indigo-400 to-indigo-600',
  sky: 'from-sky-400 to-sky-600',
  rose: 'from-rose-400 to-rose-600',
  emerald: 'from-emerald-400 to-emerald-600',
  violet: 'from-violet-400 to-violet-600',
  amber: 'from-amber-400 to-amber-500',
  slate: 'from-slate-400 to-slate-600',
}
export const toneSoft = (t: Tone) => TONE_SOFT[t]
export const moduleTone: Record<string, Tone> = {
  listening: 'sky', speaking: 'rose', vocabulary: 'emerald', pronunciation: 'violet', challenge: 'amber',
}
export const moduleIcon: Record<string, IconName> = {
  listening: 'headphones', speaking: 'mic', vocabulary: 'cards', pronunciation: 'wave', challenge: 'trophy',
}

/* ============================== Buttons ============================== */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'soft'
const BTN_VARIANT: Record<BtnVariant, string> = {
  primary: 'bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-glow active:brightness-95',
  secondary: 'bg-white text-slate-800 border border-slate-200 shadow-soft active:bg-slate-50',
  ghost: 'bg-transparent text-slate-600 active:bg-slate-200/60',
  success: 'bg-gradient-to-b from-emerald-500 to-emerald-600 text-white shadow-[0_8px_20px_-8px_rgba(5,150,105,.6)] active:brightness-95',
  danger: 'bg-rose-600 text-white shadow-[0_8px_20px_-8px_rgba(225,29,72,.6)] active:brightness-95',
  soft: 'bg-indigo-50 text-indigo-700 active:bg-indigo-100',
}
const BTN_SIZE = {
  sm: 'min-h-[40px] px-3.5 text-sm gap-1.5',
  md: 'min-h-[48px] px-5 text-[15px] gap-2',
  lg: 'min-h-[54px] px-6 text-base gap-2',
}
export function Button({
  variant = 'primary', size = 'md', full, className = '', children, ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: keyof typeof BTN_SIZE; full?: boolean }) {
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center rounded-2xl font-semibold select-none transition-all duration-200 ease-spring active:scale-[.97] disabled:opacity-45 disabled:pointer-events-none ${BTN_SIZE[size]} ${BTN_VARIANT[variant]} ${full ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  )
}

export function IconButton({ icon, label, onClick, className = '', disabled }: { icon: IconName; label: string; onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`w-11 h-11 rounded-full inline-flex items-center justify-center transition-all duration-200 active:scale-90 disabled:opacity-40 ${className}`}
    >
      <Icon name={icon} />
    </button>
  )
}

/* ============================== Surfaces ============================== */
export function Card({
  children, className = '', onClick, style, as,
}: { children: React.ReactNode; className?: string; onClick?: () => void; style?: React.CSSProperties; as?: 'div' }) {
  const base = `rounded-3xl bg-white border border-slate-200/70 shadow-soft ${className}`
  if (onClick && as !== 'div') {
    return (
      <button onClick={onClick} style={style} className={`${base} w-full text-left block transition-all duration-200 ease-spring active:scale-[.98] active:shadow-none`}>
        {children}
      </button>
    )
  }
  return <div style={style} className={base}>{children}</div>
}

export function Pill({ children, tone = 'slate', className = '' }: { children: React.ReactNode; tone?: Tone | 'white'; className?: string }) {
  const t = tone === 'white' ? 'bg-white/20 text-white' : TONE_SOFT[tone]
  return <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap ${t} ${className}`}>{children}</span>
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-1 mb-2.5">
      <h2 className="text-[11px] font-extrabold tracking-[.12em] uppercase text-slate-400">{children}</h2>
      {action}
    </div>
  )
}

export function ProgressBar({ value, tone = 'indigo', className = '' }: { value: number; tone?: Tone; className?: string }) {
  const [w, setW] = useState(0)
  const v = Math.max(0, Math.min(100, value))
  useEffect(() => {
    const r = requestAnimationFrame(() => setW(v))
    return () => cancelAnimationFrame(r)
  }, [v])
  return (
    <div role="progressbar" aria-valuenow={Math.round(v)} aria-valuemin={0} aria-valuemax={100} className={`h-2 rounded-full bg-slate-100 overflow-hidden ${className}`}>
      <div style={{ width: `${w}%` }} className={`h-full rounded-full bg-gradient-to-r ${TONE_BAR[tone]} transition-[width] duration-1000 ease-spring`} />
    </div>
  )
}

export function Chip({ active, children, onClick }: { active?: boolean; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 min-h-[38px] px-4 rounded-full text-sm font-semibold border transition-all duration-200 ease-spring active:scale-95 ${
        active ? 'bg-indigo-600 border-indigo-600 text-white shadow-glow' : 'bg-white border-slate-200 text-slate-600'
      }`}
    >
      {children}
    </button>
  )
}

/** Horizontally scrolling chip row that does not push the page sideways. */
export function ChipRow({ children }: { children: React.ReactNode }) {
  return <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4 py-1">{children}</div>
}

/** iOS-style segmented control with a sliding thumb. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  const idx = Math.max(0, options.findIndex((o) => o.value === value))
  return (
    <div className="relative grid rounded-2xl bg-slate-200/60 p-1" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      <span
        aria-hidden
        className="absolute top-1 bottom-1 left-1 rounded-xl bg-white shadow-soft transition-transform duration-300 ease-spring"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${idx * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={`relative z-10 min-h-[40px] rounded-xl text-sm font-semibold transition-colors duration-200 ${o.value === value ? 'text-indigo-700' : 'text-slate-500'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ icon = 'info', title, text, action }: { icon?: IconName; title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="text-center py-10 px-6 animate-fade-up">
      <div className="mx-auto w-16 h-16 rounded-3xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
        <Icon name={icon} className="w-7 h-7" />
      </div>
      <p className="font-bold text-slate-800">{title}</p>
      {text && <p className="text-sm text-slate-500 mt-1 leading-relaxed">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function NotFound({ back }: { back: string }) {
  return (
    <div className="max-w-2xl mx-auto px-4 pt-16">
      <EmptyState icon="search" title="We couldn't find that page" action={<Button onClick={() => navigate(back)}>Go back</Button>} />
    </div>
  )
}

/* ============================== Layout ============================== */
export function PageHeader({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: string; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 pt-safe">
      <div className="max-w-2xl mx-auto px-3 min-h-[58px] flex items-center gap-1">
        {back && (
          <button
            onClick={() => navigate(back)}
            aria-label="Back"
            className="w-11 h-11 -ml-1 rounded-full inline-flex items-center justify-center text-slate-700 transition-all duration-200 active:bg-slate-200/70 active:scale-90"
          >
            <Icon name="arrow-left" />
          </button>
        )}
        <div className={`flex-1 min-w-0 py-2 ${back ? '' : 'px-1'}`}>
          <h1 className="text-[17px] font-extrabold leading-tight truncate">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 truncate mt-0.5">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

export function Page({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <main className={`max-w-2xl mx-auto px-4 pt-4 pb-6 ${className}`}>{children}</main>
}

/** Standard activity row used in every list. Staggers in smoothly. */
export function ListCard({
  icon, tone, title, subtitle, pills, onClick, index = 0, done,
}: { icon: IconName; tone: Tone; title: string; subtitle?: string; pills?: React.ReactNode; onClick: () => void; index?: number; done?: boolean }) {
  return (
    <Card onClick={onClick} className="p-3.5 animate-slide-up" style={stagger(index)}>
      <div className="flex items-center gap-3.5">
        <span className={`relative w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${TONE_SOFT[tone]}`}>
          <Icon name={icon} className="w-6 h-6" />
          {done && (
            <span className="absolute -right-1 -bottom-1 w-5 h-5 rounded-full bg-emerald-500 text-white ring-2 ring-white flex items-center justify-center animate-pop-in">
              <Icon name="check" className="w-3 h-3" />
            </span>
          )}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-slate-900 leading-snug">{title}</p>
          {subtitle && <p className="text-[13px] text-slate-500 mt-0.5 leading-snug">{subtitle}</p>}
          {pills && <div className="flex flex-wrap gap-1.5 mt-2">{pills}</div>}
        </div>
        <Icon name="right" className="w-4 h-4 text-slate-300" />
      </div>
    </Card>
  )
}

/* ============================== Bottom nav ============================== */
export function BottomNav({ active }: { active: string }) {
  const items: { key: string; label: string; icon: IconName; path: string }[] = [
    { key: 'home', label: 'Home', icon: 'home', path: '/home' },
    { key: 'learn', label: 'Learn', icon: 'learn', path: '/learn' },
    { key: 'challenges', label: 'Challenges', icon: 'trophy', path: '/challenges' },
    { key: 'progress', label: 'Progress', icon: 'chart', path: '/progress' },
    { key: 'profile', label: 'Profile', icon: 'user', path: '/profile' },
  ]
  const idx = Math.max(0, items.findIndex((i) => i.key === active))
  return (
    <nav aria-label="Main" className="fixed bottom-0 inset-x-0 z-30 bg-white/85 backdrop-blur-xl border-t border-slate-200/70 pb-safe">
      <div className="relative max-w-2xl mx-auto grid grid-cols-5">
        <span
          aria-hidden
          className="absolute top-0 left-0 h-[3px] w-1/5 flex justify-center transition-transform duration-500 ease-spring"
          style={{ transform: `translateX(${idx * 100}%)` }}
        >
          <span className="w-9 h-full rounded-b-full bg-indigo-600" />
        </span>
        {items.map((it) => {
          const on = it.key === active
          return (
            <button
              key={it.key}
              onClick={() => { haptic(6); navigate(it.path) }}
              aria-current={on ? 'page' : undefined}
              className={`group flex flex-col items-center justify-center gap-0.5 min-h-[62px] pt-1 transition-colors duration-200 ${on ? 'text-indigo-600' : 'text-slate-400'}`}
            >
              <span className={`transition-transform duration-300 ease-spring group-active:scale-90 ${on ? '-translate-y-0.5 scale-110' : ''}`}>
                <Icon name={it.icon} className="w-[22px] h-[22px]" />
              </span>
              <span className={`text-[10.5px] font-bold transition-opacity ${on ? 'opacity-100' : 'opacity-80'}`}>{it.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ============================== Sheet (bottom modal) ============================== */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode | ((close: () => void) => React.ReactNode) }) {
  const [closing, setClosing] = useState(false)
  const close = () => {
    if (closing) return
    setClosing(true)
    window.setTimeout(onClose, 220)
  }
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  // Portal: the sheet must live outside the animated page wrapper so `fixed` is relative to the viewport.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div onClick={close} className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm ${closing ? 'animate-fade-out' : 'animate-fade-in'}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative w-full sm:max-w-lg bg-white rounded-t-[28px] sm:rounded-[28px] max-h-[92dvh] flex flex-col shadow-2xl ${closing ? 'animate-sheet-down' : 'animate-sheet-up'}`}
      >
        <div className="pt-2.5 flex justify-center sm:hidden"><span className="w-10 h-1.5 rounded-full bg-slate-200" /></div>
        <div className="px-5 pt-2 pb-3 flex items-center gap-3">
          <h2 className="flex-1 font-extrabold text-lg truncate">{title}</h2>
          <IconButton icon="x" label="Close" onClick={close} className="-mr-2 text-slate-500 active:bg-slate-100" />
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
          {typeof children === 'function' ? children(close) : children}
        </div>
      </div>
    </div>,
    document.body
  )
}

export function ConfirmSheet({ title, text, confirmLabel, onConfirm, onClose }: { title: string; text: string; confirmLabel: string; onConfirm: () => void; onClose: () => void }) {
  return (
    <Sheet title={title} onClose={onClose}>
      {(close) => (
        <div>
          <p className="text-slate-600 leading-relaxed">{text}</p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            <Button variant="secondary" onClick={close}>Cancel</Button>
            <Button variant="danger" onClick={() => { onConfirm(); close() }}>{confirmLabel}</Button>
          </div>
        </div>
      )}
    </Sheet>
  )
}

/* ============================== Quiz bits ============================== */
export function Option({
  label, letter, selected, state = 'idle', disabled, onClick,
}: { label: string; letter?: string; selected?: boolean; state?: 'idle' | 'correct' | 'wrong'; disabled?: boolean; onClick?: () => void }) {
  const cls =
    state === 'correct' ? 'border-emerald-400 bg-emerald-50 text-emerald-900 animate-pop-soft'
    : state === 'wrong' ? 'border-rose-300 bg-rose-50 text-rose-900 animate-shake'
    : selected ? 'border-indigo-500 bg-indigo-50 text-indigo-900'
    : 'border-slate-200 bg-white text-slate-800'
  const badge =
    state === 'correct' ? 'bg-emerald-500 text-white'
    : state === 'wrong' ? 'bg-rose-500 text-white'
    : selected ? 'bg-indigo-600 text-white'
    : 'bg-slate-100 text-slate-500'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`w-full text-left rounded-2xl border-2 px-3.5 py-3 min-h-[52px] flex items-center gap-3 text-[15px] font-medium leading-snug transition-all duration-200 ease-spring active:scale-[.98] disabled:pointer-events-none ${cls}`}
    >
      {letter && (
        <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold transition-colors duration-200 ${badge}`}>
          {state === 'correct' ? <Icon name="check" className="w-4 h-4" /> : state === 'wrong' ? <Icon name="x" className="w-4 h-4" /> : letter}
        </span>
      )}
      <span className="flex-1">{label}</span>
    </button>
  )
}

export function Banner({ tone = 'emerald', icon = 'check', title, children }: { tone?: Tone; icon?: IconName; title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200/70 shadow-card p-5 text-center animate-scale-in">
      <div className={`mx-auto w-14 h-14 rounded-full flex items-center justify-center mb-3 animate-pop-in ${TONE_SOFT[tone]}`}>
        <Icon name={icon} className="w-7 h-7" />
      </div>
      <p className="text-lg font-extrabold">{title}</p>
      {children && <div className="text-slate-600 text-sm mt-1 leading-relaxed">{children}</div>}
    </div>
  )
}

/* ============================== Audio: speak button ============================== */
export function SpeakButton({ text, label = 'Listen', size = 'md', variant = 'soft' }: { text: string; label?: string; size?: 'sm' | 'md'; variant?: 'soft' | 'secondary' }) {
  const [playing, setPlaying] = useState(false)
  const supported = speechSupported()
  useEffect(() => () => { if (supported) window.speechSynthesis.cancel() }, [supported])
  if (!supported) return null
  const play = () => {
    const synth = window.speechSynthesis
    if (playing) { synth.cancel(); setPlaying(false); return }
    const busy = synth.speaking || synth.pending
    synth.cancel()
    const go = () => {
      const u = makeUtterance(speakableText(text), 0.85)
      u.onend = () => setPlaying(false)
      u.onerror = () => setPlaying(false)
      setPlaying(true)
      synth.speak(u)
    }
    // Speak synchronously inside the tap (required by iOS); only delay if we had to cancel something (Chrome quirk).
    if (busy) window.setTimeout(go, 90); else go()
  }
  return (
    <Button variant={variant} size={size === 'sm' ? 'sm' : 'md'} onClick={play} aria-label={`${label}: ${text}`}>
      {playing ? <Equalizer /> : <Icon name="volume" className="w-[18px] h-[18px]" />}
      {label}
    </Button>
  )
}

export function Equalizer({ className = 'h-4' }: { className?: string }) {
  return (
    <span className={`inline-flex items-end gap-[3px] ${className}`} aria-hidden>
      {[0, 0.2, 0.4, 0.1].map((d, i) => (
        <span key={i} className="w-[3px] h-full rounded-full bg-current origin-bottom animate-eq" style={{ animationDelay: `${d}s` }} />
      ))}
    </span>
  )
}

/* ============================== Audio: multi-segment player ============================== */
export function SpeechPlayer({ segments, onPlayed }: { segments: string[]; onPlayed?: () => void }) {
  const supported = speechSupported()
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(-1)
  const [rate, setRate] = useState(0.9)
  const [finished, setFinished] = useState(false)
  const genRef = useRef(0)
  const rateRef = useRef(rate)
  rateRef.current = rate

  useEffect(() => () => { genRef.current++; if (supported) window.speechSynthesis.cancel() }, [supported])

  function speakSeg(i: number, gen: number) {
    if (gen !== genRef.current) return
    if (i >= segments.length) { setPlaying(false); setCurrent(-1); setFinished(true); return }
    setCurrent(i)
    const u = makeUtterance(segments[i], rateRef.current)
    u.onend = () => speakSeg(i + 1, gen)
    u.onerror = () => { if (gen === genRef.current) { setPlaying(false); setCurrent(-1) } }
    window.speechSynthesis.speak(u)
  }

  function start(index: number) {
    if (!supported) return
    const synth = window.speechSynthesis
    const busy = synth.speaking || synth.pending
    genRef.current++
    const gen = genRef.current
    synth.cancel()
    setPlaying(true)
    setFinished(false)
    onPlayed?.()
    if (busy) window.setTimeout(() => speakSeg(index, gen), 90)
    else speakSeg(index, gen)
  }

  function stop() {
    genRef.current++
    if (supported) window.speechSynthesis.cancel()
    setPlaying(false)
    setCurrent(-1)
  }

  if (!supported) {
    return (
      <Card className="p-4 text-sm text-slate-600 flex gap-3 items-start" as="div">
        <Icon name="info" className="w-5 h-5 mt-0.5 text-amber-500" />
        <span>Audio playback isn’t supported in this browser. Try Chrome or Safari — or open the transcript below.</span>
      </Card>
    )
  }

  const rates = [0.75, 0.9, 1.1]
  const rateLabel = (r: number) => (r === 0.75 ? 'Slow' : r === 0.9 ? 'Normal' : 'Fast')

  return (
    <Card as="div" className="p-5">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          {playing && <span className="absolute inset-0 rounded-full bg-indigo-400 animate-pulse-ring" />}
          <button
            onClick={() => (playing ? stop() : start(0))}
            aria-label={playing ? 'Stop audio' : 'Play audio'}
            className="relative w-16 h-16 rounded-full bg-gradient-to-b from-indigo-500 to-indigo-600 text-white shadow-glow flex items-center justify-center transition-transform duration-200 active:scale-90"
          >
            <Icon name={playing ? 'pause' : 'play'} className="w-7 h-7" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold">{playing ? 'Listening…' : finished ? 'Finished — play again?' : 'Tap to listen'}</p>
          <div className="mt-1.5 h-6 flex items-center text-indigo-500">
            {playing ? <Equalizer className="h-5" /> : <p className="text-xs text-slate-500">{segments.length} parts · replay any part below</p>}
          </div>
        </div>
      </div>

      <div className="mt-4 flex gap-2 overflow-x-auto hide-scrollbar -mx-1 px-1 py-1">
        {segments.map((_, i) => (
          <button
            key={i}
            onClick={() => start(i)}
            className={`shrink-0 min-h-[38px] px-3.5 rounded-full text-[13px] font-bold border transition-all duration-200 ease-spring active:scale-95 ${
              current === i ? 'bg-indigo-600 border-indigo-600 text-white scale-105' : 'bg-white border-slate-200 text-slate-600'
            }`}
          >
            Part {i + 1}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <Segmented options={rates.map((r) => ({ value: String(r), label: rateLabel(r) }))} value={String(rate)} onChange={(v) => setRate(Number(v))} />
      </div>
    </Card>
  )
}

/* ============================== Audio: recorder ============================== */
export function Recorder({ onChange }: { onChange?: (url: string | null) => void }) {
  const [state, setState] = useState<'idle' | 'recording' | 'done' | 'denied' | 'unsupported'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [secs, setSecs] = useState(0)
  const recRef = useRef<MediaRecorder | null>(null)
  const chunks = useRef<Blob[]>([])
  const timer = useRef<number | null>(null)
  const urlRef = useRef<string | null>(null)

  useEffect(() => {
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices?.getUserMedia) setState('unsupported')
    return () => {
      if (timer.current) window.clearInterval(timer.current)
      recRef.current?.stream.getTracks().forEach((t) => t.stop())
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])

  async function start() {
    try {
      if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null }
      setUrl(null); onChange?.(null)
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const rec = new MediaRecorder(stream)
      chunks.current = []
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data)
      rec.onstop = () => {
        const blob = new Blob(chunks.current, { type: rec.mimeType || 'audio/webm' })
        const u = URL.createObjectURL(blob)
        urlRef.current = u
        setUrl(u); setState('done'); onChange?.(u)
        stream.getTracks().forEach((t) => t.stop())
      }
      recRef.current = rec
      rec.start()
      haptic(15)
      setSecs(0); setState('recording')
      timer.current = window.setInterval(() => setSecs((s) => s + 1), 1000)
    } catch {
      setState('denied')
    }
  }

  function stop() {
    if (timer.current) { window.clearInterval(timer.current); timer.current = null }
    if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop()
    haptic(10)
  }

  const mmss = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`

  if (state === 'unsupported' || state === 'denied') {
    return (
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 flex gap-3 animate-fade-up">
        <Icon name="info" className="w-5 h-5 mt-0.5 shrink-0" />
        <div>
          <p className="font-bold">{state === 'denied' ? 'Microphone access was blocked' : 'Recording isn’t available here'}</p>
          <p className="mt-0.5 leading-relaxed">
            {state === 'denied' ? 'Allow the microphone in your browser settings, then try again. ' : ''}
            You can still practise out loud — recording is optional.
          </p>
          {state === 'denied' && <Button size="sm" variant="secondary" className="mt-3" onClick={() => setState('idle')}>Try again</Button>}
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white shadow-soft p-4">
      <div className="flex items-center gap-4">
        <div className="relative shrink-0">
          {state === 'recording' && <span className="absolute inset-0 rounded-full bg-rose-400 animate-pulse-ring" />}
          <button
            onClick={state === 'recording' ? stop : start}
            aria-label={state === 'recording' ? 'Stop recording' : 'Start recording'}
            className={`relative w-14 h-14 rounded-full text-white flex items-center justify-center transition-all duration-300 ease-spring active:scale-90 ${
              state === 'recording' ? 'bg-rose-600 shadow-[0_8px_20px_-6px_rgba(225,29,72,.7)]' : 'bg-gradient-to-b from-rose-500 to-rose-600 shadow-[0_8px_20px_-8px_rgba(225,29,72,.6)]'
            }`}
          >
            <Icon name={state === 'recording' ? 'stop' : 'mic'} className="w-6 h-6" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold">{state === 'recording' ? 'Recording…' : state === 'done' ? 'Recording saved' : 'Record yourself'}</p>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            {state === 'recording' ? mmss : state === 'done' ? 'Listen back below, or re-record' : 'Tap the mic and speak clearly'}
          </p>
        </div>
      </div>
      {url && (
        <div className="mt-3 animate-fade-up">
          <audio controls src={url} className="w-full h-11" />
          <p className="text-[11px] text-slate-400 mt-1.5">Your recording stays on this device and is not uploaded.</p>
        </div>
      )}
    </div>
  )
}
