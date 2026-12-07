import { useEffect, useState } from 'react'
import {
  Button, Card, Icon, NotFound, PageHeader, Pill, Recorder, SpeakButton, type IconName,
} from '../components'
import { challenges } from '../data'
import { navigate } from '../router'
import { useApp } from '../store'

const kindIcon: Record<string, IconName> = {
  talk: 'mic',
  guess: 'sparkles',
  listen: 'headphones',
  picture: 'globe',
  dialogue: 'speak',
  mission: 'award',
}

export function ChallengeList() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  return (
    <div>
      <PageHeader title="Challenge Zone" subtitle="Short challenges for every day" back={() => navigate('/home')} />
      <div className="max-w-2xl mx-auto px-4 py-4 grid grid-cols-1 gap-3">
        {challenges.map((c) => (
          <Card key={c.id} onClick={() => navigate(`/challenges/${c.id}`)} className="p-4">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0"><Icon name={kindIcon[c.kind] || 'trophy'} /></span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900">{c.title}</p>
                <p className="text-xs text-slate-500">{c.description}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <Pill tone="amber">{c.minutes} min</Pill>
                  {done.has(c.id) && <Pill tone="emerald"><Icon name="check" className="w-3 h-3" />Completed</Pill>}
                </div>
              </div>
              <Icon name="right" className="text-slate-400 mt-2" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function ChallengeDetail({ id }: { id: string }) {
  const { completeAttempt } = useApp()
  const c = challenges.find((x) => x.id === id)
  const [text, setText] = useState('')
  const [rec, setRec] = useState('')
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [blanks, setBlanks] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [left, setLeft] = useState(60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    if (left <= 0) { setRunning(false); return }
    const t = window.setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => window.clearTimeout(t)
  }, [running, left])

  if (!c) return <NotFound onBack={() => navigate('/challenges')} />

  const quiz = c.quiz
  const dialogue = c.dialogue
  const canSubmit =
    c.kind === 'guess'
      ? !!quiz && quiz.every((q) => answers[q.id] !== undefined)
      : c.kind === 'dialogue'
      ? !!dialogue && dialogue.every((_, i) => blanks[i] !== undefined)
      : text.trim().length > 0 || rec.length > 0

  function submit() {
    if (!canSubmit) return
    if (c!.kind === 'guess' && quiz) {
      const score = quiz.filter((q) => answers[q.id] === q.answer).length
      completeAttempt({ module: 'challenge', activityId: c!.id, title: c!.title, score, total: quiz.length })
    } else if (c!.kind === 'dialogue' && dialogue) {
      const score = dialogue.filter((d, i) => blanks[i] === d.answer).length
      completeAttempt({ module: 'challenge', activityId: c!.id, title: c!.title, score, total: dialogue.length })
    } else {
      completeAttempt({ module: 'challenge', activityId: c!.id, title: c!.title })
    }
    setSubmitted(true)
  }

  return (
    <div>
      <PageHeader title={c.title} subtitle={`${c.minutes} min challenge`} back={() => navigate('/challenges')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Card className="p-4">
          <p className="text-sm text-slate-600">{c.instructions}</p>
          <p className="text-sm text-slate-800 font-semibold mt-2">{c.prompt}</p>
        </Card>

        {c.kind === 'talk' && (
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="text-3xl font-extrabold tabular-nums text-indigo-700">{left}s</div>
              <Button
                variant={running ? 'danger' : 'primary'}
                size="sm"
                onClick={() => { if (left === 0) setLeft(60); setRunning((r) => !r) }}
              >
                {running ? 'Pause' : 'Start 60s timer'}
              </Button>
            </div>
          </Card>
        )}

        {c.kind === 'listen' && (
          <Card className="p-4 space-y-2">
            <p className="text-sm text-slate-600">Listen carefully, then answer.</p>
            <SpeakButton text={c.speakText || ''} label="Play the question" />
          </Card>
        )}

        {c.kind === 'picture' && (
          <Card className="p-4 space-y-2">
            <CanteenScene />
            <p className="text-xs text-slate-500 text-center italic">Illustration: {c.scene}</p>
          </Card>
        )}

        {c.kind === 'guess' && quiz && (
          <div className="space-y-3">
            {quiz.map((q, qi) => (
              <Card key={q.id} className="p-4">
                <p className="text-sm font-semibold text-slate-800">{qi + 1}. {q.prompt}</p>
                <div className="mt-2 grid grid-cols-1 gap-1.5">
                  {q.options.map((o, oi) => {
                    const selected = answers[q.id] === oi
                    const correct = submitted && oi === q.answer
                    const wrong = submitted && selected && oi !== q.answer
                    return (
                      <button
                        key={oi}
                        disabled={submitted}
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className={`text-left text-sm rounded-lg border px-3 py-2 ${correct ? 'border-emerald-400 bg-emerald-50' : wrong ? 'border-rose-400 bg-rose-50' : selected ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'}`}
                      >
                        {o}
                      </button>
                    )
                  })}
                </div>
                {submitted && <p className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-2">{q.explanation}</p>}
              </Card>
            ))}
          </div>
        )}

        {c.kind === 'dialogue' && dialogue && (
          <div className="space-y-3">
            {dialogue.map((d, i) => (
              <Card key={i} className="p-4">
                <p className="text-sm text-slate-700 whitespace-pre-line">{d.before}</p>
                <select
                  disabled={submitted}
                  value={blanks[i] ?? ''}
                  onChange={(e) => setBlanks((b) => ({ ...b, [i]: Number(e.target.value) }))}
                  className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">Choose a response…</option>
                  {d.options.map((o, oi) => <option key={oi} value={oi}>{o}</option>)}
                </select>
                {submitted && (
                  <p className={`mt-2 text-xs ${blanks[i] === d.answer ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {blanks[i] === d.answer ? 'Correct!' : `Best answer: ${d.options[d.answer]}`}
                  </p>
                )}
              </Card>
            ))}
          </div>
        )}

        {(c.kind === 'talk' || c.kind === 'listen' || c.kind === 'picture' || c.kind === 'mission') && (
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Your response</label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={4}
              className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Type your response..."
            />
            <Recorder onChange={setRec} />
            <p className="text-xs text-slate-400">{text.trim().split(/\s+/).filter(Boolean).length} words{c.minWords ? ` · target ${c.minWords}+` : ''}</p>
          </div>
        )}

        {!submitted ? (
          <Button className="w-full" disabled={!canSubmit} onClick={submit}>Complete challenge</Button>
        ) : (
          <Card className="p-4 bg-emerald-50 border-emerald-200">
            <p className="font-bold text-emerald-800">Challenge completed!</p>
            {c.kind === 'guess' && quiz && (
              <p className="text-sm text-emerald-700">Score: {quiz.filter((q) => answers[q.id] === q.answer).length}/{quiz.length}</p>
            )}
            {c.kind === 'dialogue' && dialogue && (
              <p className="text-sm text-emerald-700">Score: {dialogue.filter((d, i) => blanks[i] === d.answer).length}/{dialogue.length}</p>
            )}
            <p className="text-sm text-emerald-700 mt-1">Your response is saved on this device. Keep practising!</p>
          </Card>
        )}
      </div>
    </div>
  )
}

function CanteenScene() {
  return (
    <svg viewBox="0 0 320 200" className="w-full rounded-xl" role="img" aria-label="Illustration of a busy school canteen">
      <rect width="320" height="200" fill="#fef3c7" />
      <rect y="140" width="320" height="60" fill="#fde68a" />
      <rect x="20" y="30" width="60" height="40" rx="4" fill="#bfdbfe" stroke="#93c5fd" />
      <line x1="50" y1="30" x2="50" y2="70" stroke="#93c5fd" />
      <rect x="90" y="110" width="140" height="16" rx="4" fill="#a16207" />
      <rect x="100" y="126" width="8" height="40" fill="#854d0e" />
      <rect x="212" y="126" width="8" height="40" fill="#854d0e" />
      <circle cx="130" cy="106" r="10" fill="#fff" stroke="#e5e7eb" />
      <circle cx="170" cy="106" r="10" fill="#fff" stroke="#e5e7eb" />
      <circle cx="200" cy="106" r="10" fill="#fff" stroke="#e5e7eb" />
      <g><circle cx="125" cy="78" r="10" fill="#fca5a5" /><rect x="115" y="90" width="20" height="24" rx="8" fill="#ef4444" /></g>
      <g><circle cx="180" cy="78" r="10" fill="#fcd34d" /><rect x="170" y="90" width="20" height="24" rx="8" fill="#f59e0b" /></g>
      <g><circle cx="265" cy="60" r="11" fill="#a7f3d0" /><rect x="254" y="73" width="22" height="34" rx="9" fill="#10b981" /><rect x="246" y="88" width="40" height="6" rx="3" fill="#64748b" /><circle cx="256" cy="84" r="5" fill="#fff" stroke="#e5e7eb" /></g>
      <g><circle cx="40" cy="100" r="10" fill="#c7d2fe" /><rect x="30" y="112" width="20" height="30" rx="8" fill="#6366f1" /></g>
    </svg>
  )
}