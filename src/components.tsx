import React, { useEffect, useRef, useState } from 'react'
import type { VocabEntry } from './types'
import { getEnglishVoice, speechSupported } from './lib'
import { navigate } from './router'

/* ---------------------------- Icons ---------------------------- */
export type IconName =
  | 'home' | 'learn' | 'trophy' | 'chart' | 'user' | 'headphones' | 'mic' | 'cards'
  | 'wave' | 'play' | 'stop' | 'replay' | 'check' | 'right' | 'left' | 'star'
  | 'flame' | 'volume' | 'search' | 'x' | 'sparkles' | 'award' | 'clock' | 'globe'
  | 'lock' | 'speak' | 'arrow-left' | 'info' | 'send'

export function Icon({ name, className = 'w-5 h-5' }: { name: IconName; className?: string }) {
  const p = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none' as const,
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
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
    case 'play': return <svg {...p}><path d="M7 4l13 8-13 8z" /></svg>
    case 'stop': return <svg {...p}><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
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
    default: return <svg {...p}><circle cx="12" cy="12" r="9" /></svg>
  }
}

/* ---------------------------- Primitives ---------------------------- */
export function toneBg(tone: string) {
  const map: Record<string, string> = {
    sky: 'bg-sky-50 text-sky-600',
    rose: 'bg-rose-50 text-rose-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    violet: 'bg-violet-50 text-violet-600',
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  }
  return map[tone] || map.indigo
}

export function Button({
  children, variant = 'primary', size = 'md', className = '', ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success'
  size?: 'sm' | 'md' | 'lg'
}) {
  const base = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition active:scale-[.98] disabled:opacity-50 disabled:pointer-events-none'
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm',
    secondary: 'bg-white text-slate-800 border border-slate-200 hover:bg-slate-50',
    ghost: 'text-slate-700 hover:bg-slate-100',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
    success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  }
  const sizes = { sm: 'px-3 py-1.5 text-sm', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-base' }
  return <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>{children}</button>
}

export function Card({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  if (onClick) {
    return <button onClick={onClick} className={`bg-white rounded-2xl border border-slate-200 shadow-sm text-left w-full active:scale-[.99] transition ${className}`}>{children}</button>
  }
  return <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm ${className}`}>{children}</div>
}

export function Pill({ children, tone = 'slate' }: { children: React.ReactNode; tone?: 'slate' | 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' }) {
  const tones = {
    slate: 'bg-slate-100 text-slate-600',
    indigo: 'bg-indigo-50 text-indigo-700',
    emerald: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    rose: 'bg-rose-50 text-rose-700',
    sky: 'bg-sky-50 text-sky-700',
  }
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>
}

export function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
      <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  )
}

export function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border ${active ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>
      {children}
    </button>
  )
}

export function EmptyState({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="text-center py-10 px-4">
      <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-400"><Icon name="info" /></div>
      <p className="mt-3 font-semibold text-slate-700">{title}</p>
      <p className="text-sm text-slate-500 mt-1">{desc}</p>
    </div>
  )
}

export function NotFound({ onBack }: { onBack: () => void }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="text-lg font-bold text-slate-800">Not found</p>
      <p className="text-sm text-slate-500 mt-1">This item may have been removed.</p>
      <Button className="mt-4" onClick={onBack}>Go back</Button>
    </div>
  )
}

export function PageHeader({ title, subtitle, back, right }: { title: string; subtitle?: string; back?: () => void; right?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 bg-slate-50/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        {back && (
          <button onClick={back} className="p-2 -ml-2 rounded-lg hover:bg-slate-200" aria-label="Back">
            <Icon name="arrow-left" />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold text-slate-900 truncate">{title}</h1>
          {subtitle && <p className="text-xs text-slate-500 truncate">{subtitle}</p>}
        </div>
        {right}
      </div>
    </header>
  )
}

/* ---------------------------- Speech ---------------------------- */
export function SpeakButton({ text, label = 'Listen' }: { text: string; label?: string }) {
  const [playing, setPlaying] = useState(false)
  function speak() {
    if (!speechSupported()) return
    window.speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    const v = getEnglishVoice()
    if (v) { u.voice = v; u.lang = v.lang } else { u.lang = 'en-US' }
    u.rate = 0.9
    u.onend = () => setPlaying(false)
    u.onerror = () => setPlaying(false)
    setPlaying(true)
    window.speechSynthesis.speak(u)
  }
  return (
    <button
      onClick={speak}
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold ${playing ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-600'}`}
    >
      <Icon name="volume" className="w-3.5 h-3.5" />
      {label && <span>{label}</span>}
    </button>
  )
}

export function SpeechPlayer({ segments, onPlayed }: { segments: string[]; onPlayed?: () => void }) {
  const supported = speechSupported()
  const [rate, setRate] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(-1)
  const cancelRef = useRef(true)
  const rateRef = useRef(1)
  const startedRef = useRef(false)
  rateRef.current = rate

  useEffect(() => {
    return () => {
      cancelRef.current = true
      if (supported) window.speechSynthesis.cancel()
    }
  }, [supported])

  function speak(i: number) {
    if (cancelRef.current) return
    if (i >= segments.length) { setPlaying(false); setCurrent(-1); return }
    setCurrent(i)
    const u = new SpeechSynthesisUtterance(segments[i])
    u.rate = rateRef.current
    const v = getEnglishVoice()
    if (v) { u.voice = v; u.lang = v.lang } else { u.lang = 'en-US' }
    u.onend = () => { if (!cancelRef.current) speak(i + 1) }
    u.onerror = () => { if (!cancelRef.current) { setPlaying(false); setCurrent(-1) } }
    window.speechSynthesis.speak(u)
  }

  function start(index: number) {
    if (!supported) return
    cancelRef.current = true
    window.speechSynthesis.cancel()
    window.setTimeout(() => {
      cancelRef.current = false
      setPlaying(true)
      if (!startedRef.current) { startedRef.current = true; onPlayed?.() }
      speak(index)
    }, 80)
  }

  function stop() {
    cancelRef.current = true
    if (supported) window.speechSynthesis.cancel()
    setPlaying(false)
    setCurrent(-1)
  }

  function changeRate(r: number) {
    setRate(r)
    if (playing && current >= 0) start(current)
  }

  if (!supported) {
    return (
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-800">
        Audio playback is not supported in this browser. Read the transcript below and continue the activity.
      </div>
    )
  }

  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <Icon name="headphones" className="w-4 h-4" /> Audio
        </div>
        <div className="flex gap-1">
          {[0.75, 1, 1.25].map((r) => (
            <button
              key={r}
              onClick={() => changeRate(r)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${rate === r ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button
          onClick={() => (playing ? stop() : start(current >= 0 ? current : 0))}
          className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow"
          aria-label={playing ? 'Stop' : 'Play'}
        >
          <Icon name={playing ? 'stop' : 'play'} className="w-6 h-6" />
        </button>
        <button onClick={() => start(0)} className="w-10 h-10 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center" aria-label="Replay from start">
          <Icon name="replay" className="w-5 h-5" />
        </button>
        <div className="flex-1 text-xs text-slate-500">
          {playing && current >= 0 ? `Playing segment ${current + 1} of ${segments.length}` : 'Tap play. You can replay a segment or change the speed.'}
        </div>
      </div>
      <div className="space-y-1.5">
        {segments.map((s, i) => (
          <button
            key={i}
            onClick={() => start(i)}
            className={`w-full text-left text-sm rounded-lg px-2 py-1.5 flex items-start gap-2 ${current === i ? 'bg-indigo-50 text-indigo-900' : 'hover:bg-slate-50 text-slate-700'}`}
          >
            <span className="text-[10px] font-bold text-slate-400 mt-0.5 shrink-0">{i + 1}</span>
            <span className="flex-1">{s}</span>
            <Icon name="play" className="w-3.5 h-3.5 mt-1 text-slate-400 shrink-0" />
          </button>
        ))}
      </div>
    </div>
  )
}

/* ---------------------------- Recorder ---------------------------- */
export function Recorder({ onChange }: { onChange: (url: string) => void }) {
  const supported =
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia &&
    typeof MediaRecorder !== 'undefined'

  const [status, setStatus] = useState<'idle' | 'recording' | 'ready' | 'error'>('idle')
  const [error, setError] = useState('')
  const [url, setUrl] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(0)
  const mrRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)
  const urlRef = useRef<string | null>(null)
  urlRef.current = url

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    }
  }, [])

  async function start() {
    setError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const mr = new MediaRecorder(stream)
      chunksRef.current = []
      mr.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data) }
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type || 'audio/webm' })
        const u = URL.createObjectURL(blob)
        setUrl(u)
        setStatus('ready')
        onChange(u)
      }
      mrRef.current = mr
      mr.start()
      setSeconds(0)
      setStatus('recording')
      timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000)
    } catch (e: any) {
      setStatus('error')
      setError(
        e?.name === 'NotAllowedError'
          ? 'Microphone permission was denied. You can type your response instead.'
          : 'Could not start recording. You can type your response instead.'
      )
    }
  }

  function stop() {
    if (timerRef.current) { window.clearInterval(timerRef.current); timerRef.current = null }
    mrRef.current?.stop()
  }

  function reset() {
    if (url) URL.revokeObjectURL(url)
    setUrl(null)
    setStatus('idle')
    setSeconds(0)
    onChange('')
  }

  if (!supported) {
    return <div className="text-xs text-slate-500 bg-slate-100 rounded-lg p-2">Voice recording is not supported in this browser. Please type your response instead.</div>
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      {status === 'idle' && (
        <Button variant="secondary" onClick={start}><Icon name="mic" className="w-4 h-4" /> Record voice</Button>
      )}
      {status === 'recording' && (
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-2 text-sm text-rose-600 font-semibold">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" /> Recording {seconds}s
          </span>
          <Button variant="danger" size="sm" onClick={stop}><Icon name="stop" className="w-4 h-4" /> Stop</Button>
        </div>
      )}
      {status === 'ready' && url && (
        <div className="space-y-2">
          <audio controls src={url} className="w-full h-10" />
          <Button variant="secondary" size="sm" onClick={reset}><Icon name="replay" className="w-4 h-4" /> Re-record</Button>
        </div>
      )}
      {status === 'error' && <div className="text-xs text-rose-600">{error}</div>}
    </div>
  )
}

/* ---------------------------- Navigation ---------------------------- */
const NAV = [
  { key: 'home', label: 'Home', icon: 'home' as IconName, href: '/home' },
  { key: 'learn', label: 'Learn', icon: 'learn' as IconName, href: '/learn' },
  { key: 'challenges', label: 'Challenges', icon: 'trophy' as IconName, href: '/challenges' },
  { key: 'progress', label: 'Progress', icon: 'chart' as IconName, href: '/progress' },
  { key: 'profile', label: 'Profile', icon: 'user' as IconName, href: '/profile' },
]

export function BottomNav({ current }: { current: string }) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
      <div className="max-w-2xl mx-auto grid grid-cols-5">
        {NAV.map((n) => {
          const active =
            current === n.key ||
            (n.key === 'learn' && ['listening', 'speaking', 'vocabulary', 'pronunciation', 'learn'].includes(current))
          return (
            <button
              key={n.key}
              onClick={() => navigate(n.href)}
              className={`flex flex-col items-center gap-0.5 py-2 ${active ? 'text-indigo-600' : 'text-slate-500'}`}
            >
              <Icon name={n.icon} className="w-5 h-5" />
              <span className="text-[10px] font-medium">{n.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}

/* ---------------------------- Vocab row ---------------------------- */
export function VocabRow({ v, saved, onToggle }: { v: VocabEntry; saved: boolean; onToggle: () => void }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-3">
      <div className="flex items-start gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-bold text-slate-900">{v.term}</p>
            <Pill>{v.pos}</Pill>
          </div>
          <p className="text-sm text-slate-600">{v.meaning}</p>
          <p className="text-xs text-slate-500 mt-1 italic">"{v.example}"</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <SpeakButton text={v.term} label="" />
          <button
            onClick={onToggle}
            className={`px-2 py-1 rounded-lg text-xs font-semibold ${saved ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}