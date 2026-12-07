import type React from 'react'
import type { ModuleKey } from './types'

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
}

export function dateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function todayStr() {
  return dateStr(new Date())
}

export function yesterdayStr() {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return dateStr(d)
}

/** The streak that is really alive: it resets to 0 if the learner skipped a day. */
export function effectiveStreak(s: { streak: number; lastActive: string | null }) {
  return s.lastActive === todayStr() || s.lastActive === yesterdayStr() ? s.streak : 0
}

export function pointsFor(m: ModuleKey): number {
  return ({ listening: 15, speaking: 20, vocabulary: 10, pronunciation: 10, challenge: 20 } as const)[m]
}

/* ---------------------------- Speech ---------------------------- */
export function speechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined'
}

/** Chrome loads voices asynchronously — ask early so the first tap already has a voice. */
export function warmVoices() {
  if (!speechSupported()) return
  const synth = window.speechSynthesis
  synth.getVoices()
  synth.addEventListener?.('voiceschanged', () => synth.getVoices())
}

export function getEnglishVoice(): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  return (
    voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    null
  )
}

export function makeUtterance(text: string, rate = 0.9) {
  const u = new SpeechSynthesisUtterance(text)
  const v = getEnglishVoice()
  if (v) { u.voice = v; u.lang = v.lang } else { u.lang = 'en-US' }
  u.rate = rate
  return u
}

/** Turns "ship / sheep" or "PREsent (noun) / preSENT (verb)" into something a TTS voice reads well. */
export function speakableText(text: string) {
  return text.replace(/\s*\([^)]*\)/g, '').replace(/\s*\/\s*/g, '. ').toLowerCase()
}

/* ---------------------------- Misc ---------------------------- */
export function haptic(ms = 12) {
  try { navigator.vibrate?.(ms) } catch { /* ignore */ }
}

export type ToastDetail = { type: 'success' | 'info' | 'error' | 'reward'; title: string; message?: string }
export function emitToast(detail: ToastDetail) {
  window.dispatchEvent(new CustomEvent('app-toast', { detail }))
}

export function formatDate(ts: number) {
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function formatDue(due: string) {
  const d = new Date(due + 'T00:00:00')
  return isNaN(d.getTime()) ? due : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function isOverdue(due: string) {
  return !!due && due < todayStr()
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export function unique<T>(arr: T[]): T[] {
  return Array.from(new Set(arr))
}

export function stagger(i: number, base = 0): React.CSSProperties {
  return { animationDelay: `${base + Math.min(i, 8) * 55}ms` }
}

export function wordCount(s: string) {
  return s.trim().split(/\s+/).filter(Boolean).length
}
