import { useState } from 'react'
import {
  Button, Card, FilterChip, Icon, NotFound, PageHeader, Pill, SpeechPlayer, VocabRow, EmptyState,
} from '../components'
import { listeningActivities, vocabEntries } from '../data'
import { navigate } from '../router'
import { useApp } from '../store'
import type { VocabEntry } from '../types'

export function ListeningList() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  const [topic, setTopic] = useState('All')
  const [level, setLevel] = useState('All')
  const topics = ['All', ...Array.from(new Set(listeningActivities.map((a) => a.topic)))]
  const filtered = listeningActivities.filter(
    (a) => (topic === 'All' || a.topic === topic) && (level === 'All' || a.level === level)
  )

  return (
    <div>
      <PageHeader title="Listening Lab" subtitle="Adjustable speed, replay and transcripts" back={() => navigate('/learn')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {topics.map((t) => <FilterChip key={t} active={topic === t} onClick={() => setTopic(t)}>{t}</FilterChip>)}
        </div>
        <div className="flex gap-2">
          {['All', 'B1', 'B2'].map((l) => <FilterChip key={l} active={level === l} onClick={() => setLevel(l)}>{l === 'All' ? 'All levels' : l}</FilterChip>)}
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No activities match" desc="Try another topic or level." />
        ) : (
          <div className="space-y-3">
            {filtered.map((a) => (
              <Card key={a.id} onClick={() => navigate(`/listening/${a.id}`)} className="p-4">
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0"><Icon name="headphones" /></span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900">{a.title}</p>
                    <p className="text-xs text-slate-500">{a.topic} · {a.minutes} min · {a.accent}</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      <Pill tone="indigo">{a.level}</Pill>
                      {done.has(a.id) && <Pill tone="emerald"><Icon name="check" className="w-3 h-3" />Completed</Pill>}
                    </div>
                  </div>
                  <Icon name="right" className="text-slate-400 mt-2" />
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function ListeningDetail({ id }: { id: string }) {
  const { state, completeAttempt, toggleVocab } = useApp()
  const activity = listeningActivities.find((a) => a.id === id)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [hasListened, setHasListened] = useState(false)

  if (!activity) return <NotFound onBack={() => navigate('/listening')} />

  const score = activity.questions.filter((q) => answers[q.id] === q.answer).length
  const allAnswered = activity.questions.every((q) => answers[q.id] !== undefined)
  const done = state.attempts.some((a) => a.activityId === activity.id)
  const showTranscript = hasListened || submitted

  function submit() {
    if (!allAnswered) return
    setSubmitted(true)
    completeAttempt({ module: 'listening', activityId: activity!.id, title: activity!.title, score, total: activity!.questions.length })
  }

  const vocab = activity.vocabIds.map((vid) => vocabEntries.find((v) => v.id === vid)).filter(Boolean) as VocabEntry[]

  return (
    <div>
      <PageHeader title={activity.title} subtitle={`${activity.topic} · ${activity.level} · ${activity.minutes} min`} back={() => navigate('/listening')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Card className="p-4">
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Objective: </span>{activity.objective}</p>
          {done && <div className="mt-2"><Pill tone="emerald">Already completed</Pill></div>}
        </Card>

        <SpeechPlayer segments={activity.segments.map((s) => s.text)} onPlayed={() => setHasListened(true)} />

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Comprehension</h2>
          <div className="space-y-3">
            {activity.questions.map((q, qi) => (
              <Card key={q.id} className="p-4">
                <p className="font-semibold text-slate-800 text-sm">{qi + 1}. {q.prompt}</p>
                <div className="mt-2 space-y-1.5">
                  {q.options.map((o, oi) => {
                    const selected = answers[q.id] === oi
                    const correct = submitted && oi === q.answer
                    const wrong = submitted && selected && oi !== q.answer
                    return (
                      <button
                        key={oi}
                        disabled={submitted}
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: oi }))}
                        className={`w-full text-left text-sm rounded-lg border px-3 py-2 flex items-center gap-2 ${
                          correct ? 'border-emerald-400 bg-emerald-50' : wrong ? 'border-rose-400 bg-rose-50' : selected ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px] font-bold">{String.fromCharCode(65 + oi)}</span>
                        <span className="flex-1">{o}</span>
                        {correct && <Icon name="check" className="w-4 h-4 text-emerald-600" />}
                      </button>
                    )
                  })}
                </div>
                {submitted && <p className="mt-2 text-xs text-slate-500 bg-slate-50 rounded-lg p-2">{q.explanation}</p>}
              </Card>
            ))}
          </div>
          {!submitted ? (
            <Button className="w-full mt-3" disabled={!allAnswered} onClick={submit}>Submit answers</Button>
          ) : (
            <Card className="mt-3 p-4 bg-emerald-50 border-emerald-200">
              <p className="font-bold text-emerald-800">Score: {score}/{activity.questions.length}</p>
              <p className="text-xs text-emerald-700 mt-1">Review the explanations and the transcript below.</p>
            </Card>
          )}
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Transcript</h2>
          {showTranscript ? (
            <Card className="p-4 space-y-1.5">
              {activity.segments.map((s, i) => (
                <p key={i} className="text-sm text-slate-700"><span className="font-semibold text-slate-500">{s.speaker}: </span>{s.text}</p>
              ))}
            </Card>
          ) : (
            <Card className="p-4 text-sm text-slate-500 flex items-center gap-2">
              <Icon name="lock" className="w-4 h-4" /> Play the audio or submit your answers to reveal the transcript.
            </Card>
          )}
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Key vocabulary</h2>
          <div className="space-y-2">
            {vocab.map((v) => (
              <VocabRow key={v.id} v={v} saved={state.savedVocab.includes(v.id)} onToggle={() => toggleVocab(v.id)} />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}