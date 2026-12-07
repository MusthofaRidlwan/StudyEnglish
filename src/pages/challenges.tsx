import React, { useEffect, useRef, useState } from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Banner, Button, Card, Icon, ListCard, NotFound, Option, Page, PageHeader, Pill, ProgressBar, Recorder, SectionTitle, SpeakButton, type IconName } from '../components'
import { completedIds } from '../catalog'
import { challenges } from '../data'
import { haptic, stagger, wordCount } from '../lib'
import type { Challenge, ChallengeKind, Question } from '../types'

const KIND_ICON: Record<ChallengeKind, IconName> = {
  talk: 'clock', guess: 'sparkles', listen: 'headphones', picture: 'eye', dialogue: 'speak', mission: 'star',
}

export function ChallengeList() {
  const { state } = useApp()
  const done = completedIds(state)
  return (
    <div>
      <PageHeader title="Challenges" subtitle="Short missions · +20 points each" />
      <Page className="space-y-3">
        {challenges.map((c, i) => (
          <ListCard
            key={c.id}
            index={i}
            icon={KIND_ICON[c.kind]}
            tone="amber"
            title={c.title}
            subtitle={c.description}
            done={done.has(c.id)}
            onClick={() => navigate(`/challenges/${c.id}`)}
            pills={<Pill tone="amber">{c.minutes} min</Pill>}
          />
        ))}
      </Page>
    </div>
  )
}

export function ChallengeDetail({ id }: { id: string }) {
  const { completeAttempt } = useApp()
  const c = challenges.find((x) => x.id === id)
  const [finished, setFinished] = useState(false)
  if (!c) return <NotFound back="/challenges" />

  function finish(score?: number, total?: number) {
    if (!c) return
    setFinished(true)
    completeAttempt({ module: 'challenge', activityId: c.id, title: c.title, score, total })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <PageHeader title={c.title} subtitle={`${c.minutes} min`} back="/challenges" />
      <Page className="space-y-5">
        {finished ? (
          <div className="space-y-4 pt-4">
            <Banner tone="amber" icon="trophy" title="Challenge complete!">Brilliant effort. Try another mission to keep your streak going.</Banner>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => setFinished(false)}>Try again</Button>
              <Button onClick={() => navigate('/challenges')}>More challenges</Button>
            </div>
          </div>
        ) : (
          <>
            <Card as="div" className="p-4 flex gap-3 animate-slide-up">
              <span className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><Icon name="info" /></span>
              <p className="text-[15px] leading-relaxed">{c.instructions}</p>
            </Card>
            {c.kind === 'guess' && c.quiz && <QuizChallenge quiz={c.quiz} onFinish={finish} />}
            {c.kind === 'dialogue' && c.dialogue && <DialogueChallenge c={c} onFinish={finish} />}
            {(c.kind === 'talk' || c.kind === 'listen' || c.kind === 'picture' || c.kind === 'mission') && <OpenChallenge c={c} onFinish={() => finish()} />}
          </>
        )}
      </Page>
    </div>
  )
}

/* ---------------- Multiple-choice (Guess the word) ---------------- */
function QuizChallenge({ quiz, onFinish }: { quiz: Question[]; onFinish: (s: number, t: number) => void }) {
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const q = quiz[qi]
  function choose(oi: number) {
    if (picked !== null) return
    setPicked(oi)
    const ok = oi === q.answer
    haptic(ok ? 12 : 25)
    if (ok) setScore((s) => s + 1)
  }
  function next() {
    if (qi + 1 >= quiz.length) onFinish(score, quiz.length)
    else { setQi(qi + 1); setPicked(null) }
  }
  return (
    <div key={qi} className="space-y-4 animate-fade-up">
      <div>
        <div className="flex justify-between text-xs font-bold text-slate-400 mb-2 tabular-nums"><span>Question {qi + 1} of {quiz.length}</span><span>Score {score}</span></div>
        <ProgressBar value={((qi + (picked !== null ? 1 : 0)) / quiz.length) * 100} tone="amber" />
      </div>
      <p className="text-[17px] font-bold leading-snug">{q.prompt}</p>
      <div className="space-y-2">
        {q.options.map((o, oi) => (
          <Option
            key={oi}
            letter={'ABCD'[oi]}
            label={o}
            disabled={picked !== null}
            state={picked === null ? 'idle' : oi === q.answer ? 'correct' : oi === picked ? 'wrong' : 'idle'}
            onClick={() => choose(oi)}
          />
        ))}
      </div>
      {picked !== null && (
        <>
          <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded-2xl p-3 leading-relaxed animate-fade-up">{q.explanation}</p>
          <Button full size="lg" onClick={next}>{qi + 1 >= quiz.length ? 'Finish' : 'Next question'}</Button>
        </>
      )}
    </div>
  )
}

/* ---------------- Dialogue (chat bubbles) ---------------- */
function DialogueChallenge({ c, onFinish }: { c: Challenge; onFinish: (s: number, t: number) => void }) {
  const lines = c.dialogue ?? []
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const bottom = useRef<HTMLDivElement>(null)
  const [history, setHistory] = useState<{ them: string; me: string; ok: boolean }[]>([])
  const d = lines[step]
  const them = d.before.replace(/\s*—\s*You:\s*$/, '')

  useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [history.length, picked])

  function choose(oi: number) {
    if (picked !== null) return
    setPicked(oi)
    const ok = oi === d.answer
    haptic(ok ? 12 : 25)
    if (ok) setScore((s) => s + 1)
  }
  function next() {
    if (picked === null) return
    setHistory((h) => [...h, { them, me: d.options[picked], ok: picked === d.answer }])
    if (step + 1 >= lines.length) { onFinish(score, lines.length); return }
    setStep(step + 1)
    setPicked(null)
  }

  return (
    <div className="space-y-3">
      <ProgressBar value={((step + (picked !== null ? 1 : 0)) / lines.length) * 100} tone="amber" />
      <div className="space-y-2.5">
        {history.map((h, i) => (
          <div key={i} className="space-y-2">
            <Bubble side="left">{h.them}</Bubble>
            <Bubble side="right" ok={h.ok}>{h.me}</Bubble>
          </div>
        ))}
        <div key={step} className="space-y-2 animate-fade-up"><Bubble side="left">{them}</Bubble></div>
      </div>
      <SectionTitle>Choose your reply</SectionTitle>
      <div key={`o${step}`} className="space-y-2 animate-fade-up">
        {d.options.map((o, oi) => (
          <Option key={oi} label={o} disabled={picked !== null} state={picked === null ? 'idle' : oi === d.answer ? 'correct' : oi === picked ? 'wrong' : 'idle'} onClick={() => choose(oi)} />
        ))}
      </div>
      {picked !== null && <Button full size="lg" onClick={next} className="animate-fade-up">{step + 1 >= lines.length ? 'Finish' : 'Continue'}</Button>}
      <div ref={bottom} />
    </div>
  )
}

function Bubble({ side, ok, children }: { side: 'left' | 'right'; ok?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex ${side === 'right' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-3xl px-4 py-2.5 text-[15px] leading-snug ${
        side === 'left' ? 'bg-white border border-slate-200 rounded-bl-lg shadow-soft'
        : ok ? 'bg-emerald-500 text-white rounded-br-lg' : 'bg-rose-400 text-white rounded-br-lg'
      }`}>{children}</div>
    </div>
  )
}

/* ---------------- Open response: talk / listen / picture / mission ---------------- */
function OpenChallenge({ c, onFinish }: { c: Challenge; onFinish: () => void }) {
  const [text, setText] = useState('')
  const [rec, setRec] = useState<string | null>(null)
  const min = c.minWords ?? (c.kind === 'mission' ? 12 : 15)
  const ready = wordCount(text) >= min || !!rec

  return (
    <div className="space-y-5">
      <Card as="div" className="p-5 animate-slide-up" style={stagger(1)}>
        <p className="text-[11px] font-extrabold tracking-[.12em] uppercase text-amber-600">Your task</p>
        <p className="text-[17px] font-bold leading-snug mt-1.5">{c.prompt}</p>
        {c.speakText && <div className="mt-4"><SpeakButton text={c.speakText} label="Play the question" /></div>}
      </Card>

      {c.kind === 'picture' && <CanteenScene />}
      {c.kind === 'talk' && <TalkTimer />}

      <section className="space-y-3 animate-slide-up" style={stagger(2)}>
        <SectionTitle>Your answer</SectionTitle>
        <Recorder onChange={setRec} />
        <textarea className="field min-h-[130px] resize-y" placeholder="Type your answer here…" value={text} onChange={(e) => setText(e.target.value)} />
        <div className="flex items-center justify-between px-1 text-xs text-slate-400 tabular-nums">
          <span>{wordCount(text)} / {min} words</span>
          <span>or record your voice</span>
        </div>
        <ProgressBar value={Math.min(100, (wordCount(text) / min) * 100)} tone="amber" />
      </section>
      <Button full size="lg" disabled={!ready} onClick={onFinish}>Complete challenge</Button>
    </div>
  )
}

function TalkTimer() {
  const TOTAL = 60
  const [left, setLeft] = useState(TOTAL)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => {
      setLeft((l) => {
        if (l <= 1) { window.clearInterval(t); setRunning(false); haptic(40); return 0 }
        return l - 1
      })
    }, 1000)
    return () => window.clearInterval(t)
  }, [running])

  const R = 54
  const C = 2 * Math.PI * R
  const progress = left / TOTAL
  return (
    <Card as="div" className="p-5 flex flex-col items-center animate-slide-up" style={stagger(2)}>
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden>
          <circle cx="60" cy="60" r={R} fill="none" stroke="#f1f5f9" strokeWidth="10" />
          <circle
            cx="60" cy="60" r={R} fill="none" strokeWidth="10" strokeLinecap="round"
            stroke={left <= 10 ? '#f43f5e' : '#f59e0b'}
            strokeDasharray={C}
            strokeDashoffset={C * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 1s linear, stroke .3s' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-4xl font-extrabold tabular-nums transition-colors ${left <= 10 && running ? 'text-rose-500' : 'text-slate-900'}`}>{left}</span>
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">seconds</span>
        </div>
      </div>
      <div className="mt-4 flex gap-3">
        <Button variant={running ? 'secondary' : 'primary'} onClick={() => { if (left === 0) setLeft(TOTAL); setRunning((r) => !r) }}>
          <Icon name={running ? 'pause' : 'play'} className="w-4 h-4" />{running ? 'Pause' : left === TOTAL ? 'Start timer' : left === 0 ? 'Restart' : 'Resume'}
        </Button>
        <Button variant="ghost" onClick={() => { setRunning(false); setLeft(TOTAL) }}><Icon name="replay" className="w-4 h-4" />Reset</Button>
      </div>
    </Card>
  )
}

function CanteenScene() {
  return (
    <div className="rounded-3xl overflow-hidden border border-slate-200/70 shadow-soft animate-slide-up" style={stagger(1)}>
      <svg viewBox="0 0 400 240" className="w-full h-auto block" role="img" aria-label="A busy school canteen at lunchtime">
        <rect width="400" height="240" fill="#fef3c7" />
        <rect y="150" width="400" height="90" fill="#fde68a" />
        <rect x="20" y="30" width="110" height="60" rx="8" fill="#bae6fd" />
        <rect x="150" y="30" width="110" height="60" rx="8" fill="#bae6fd" />
        <rect x="280" y="22" width="100" height="70" rx="10" fill="#fff" stroke="#e2e8f0" />
        <text x="330" y="52" textAnchor="middle" fontSize="13" fontWeight="700" fill="#b45309">MENU</text>
        <rect x="296" y="60" width="68" height="4" rx="2" fill="#fcd34d" /><rect x="296" y="70" width="52" height="4" rx="2" fill="#fcd34d" />
        <rect x="20" y="130" width="130" height="14" rx="7" fill="#b45309" /><rect x="40" y="144" width="8" height="50" fill="#92400e" /><rect x="122" y="144" width="8" height="50" fill="#92400e" />
        <rect x="230" y="130" width="140" height="14" rx="7" fill="#b45309" /><rect x="250" y="144" width="8" height="50" fill="#92400e" /><rect x="342" y="144" width="8" height="50" fill="#92400e" />
        <circle cx="50" cy="100" r="16" fill="#f472b6" /><rect x="36" y="114" width="28" height="22" rx="10" fill="#ec4899" />
        <circle cx="110" cy="100" r="16" fill="#60a5fa" /><rect x="96" y="114" width="28" height="22" rx="10" fill="#3b82f6" />
        <ellipse cx="75" cy="127" rx="14" ry="4" fill="#fff" /><ellipse cx="135" cy="127" rx="14" ry="4" fill="#fff" />
        <circle cx="270" cy="100" r="16" fill="#34d399" /><rect x="256" y="114" width="28" height="22" rx="10" fill="#10b981" />
        <circle cx="335" cy="100" r="16" fill="#fbbf24" /><rect x="321" y="114" width="28" height="22" rx="10" fill="#f59e0b" />
        <ellipse cx="302" cy="127" rx="14" ry="4" fill="#fff" />
        <rect x="170" y="150" width="60" height="30" rx="6" fill="#a78bfa" /><circle cx="200" cy="140" r="14" fill="#c4b5fd" />
        <rect x="150" y="186" width="100" height="14" rx="7" fill="#7c3aed" opacity=".25" />
      </svg>
      <p className="bg-white text-xs text-slate-500 text-center py-2.5 px-3">Illustration: a busy school canteen at lunchtime</p>
    </div>
  )
}
