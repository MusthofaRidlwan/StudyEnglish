import { useState } from 'react'
import {
  Button, Card, EmptyState, FilterChip, Icon, NotFound, PageHeader, Pill, Recorder,
} from '../components'
import { roleplays } from '../data'
import { navigate } from '../router'
import { useApp } from '../store'

export function SpeakingList() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  const [level, setLevel] = useState('All')
  const filtered = roleplays.filter((r) => level === 'All' || r.level === level)

  return (
    <div>
      <PageHeader title="Speaking Studio" subtitle="Guided and free roleplay. Record or type." back={() => navigate('/learn')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="flex gap-2">
          {['All', 'B1', 'B2'].map((l) => <FilterChip key={l} active={level === l} onClick={() => setLevel(l)}>{l === 'All' ? 'All levels' : l}</FilterChip>)}
        </div>
        {filtered.length === 0 ? (
          <EmptyState title="No roleplays match" desc="Try another level." />
        ) : (
          <div className="space-y-3">
            {filtered.map((r) => (
              <Card key={r.id} onClick={() => navigate(`/speaking/${r.id}`)} className="p-4">
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0"><Icon name="mic" /></span>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900">{r.title}</p>
                    <p className="text-xs text-slate-500">{r.topic} · {r.minutes} min · {r.learnerRole}</p>
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      <Pill tone="indigo">{r.level}</Pill>
                      {done.has(r.id) && <Pill tone="emerald"><Icon name="check" className="w-3 h-3" />Completed</Pill>}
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

export function SpeakingDetail({ id }: { id: string }) {
  const { state, completeAttempt } = useApp()
  const r = roleplays.find((x) => x.id === id)
  const [mode, setMode] = useState<'guided' | 'free'>('guided')
  const [text, setText] = useState('')
  const [recording, setRecording] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [selfChecks, setSelfChecks] = useState<Record<number, boolean>>({})

  if (!r) return <NotFound onBack={() => navigate('/speaking')} />

  const done = state.attempts.some((a) => a.activityId === r.id)
  const canSubmit = text.trim().length > 0 || recording.length > 0

  function submit() {
    if (!canSubmit) return
    setSubmitted(true)
    completeAttempt({ module: 'speaking', activityId: r!.id, title: r!.title })
  }

  return (
    <div>
      <PageHeader title={r.title} subtitle={`${r.topic} · ${r.level} · ${r.minutes} min`} back={() => navigate('/speaking')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {done && <Pill tone="emerald">Already completed</Pill>}

        <Card className="p-4 space-y-2">
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Scenario: </span>{r.scenario}</p>
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Your role: </span>{r.learnerRole}</p>
          <p className="text-sm text-slate-600"><span className="font-semibold text-slate-800">Goal: </span>{r.goal}</p>
        </Card>

        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => setMode('guided')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${mode === 'guided' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>Guided Roleplay</button>
          <button onClick={() => setMode('free')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${mode === 'free' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>Free Roleplay</button>
        </div>

        <Card className="p-4">
          <h3 className="text-sm font-bold text-slate-800 mb-2">Useful expressions</h3>
          <div className="flex flex-wrap gap-1.5">
            {r.usefulExpressions.map((e) => <Pill key={e} tone="indigo">{e}</Pill>)}
          </div>
        </Card>

        {mode === 'guided' ? (
          <Card className="p-4">
            <h3 className="text-sm font-bold text-slate-800 mb-2">Guided steps</h3>
            <ol className="space-y-1.5">
              {r.guidedPrompts.map((p, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </Card>
        ) : (
          <Card className="p-4 bg-rose-50 border-rose-200">
            <h3 className="text-sm font-bold text-slate-800 mb-1">Your task</h3>
            <p className="text-sm text-slate-700">{r.freePrompt}</p>
          </Card>
        )}

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700">Your response</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Type your response here..."
          />
          <Recorder onChange={setRecording} />
          <p className="text-xs text-slate-400">{text.trim().split(/\s+/).filter(Boolean).length} words · Recording {recording ? 'ready' : 'not started'}</p>
        </div>

        {!submitted ? (
          <Button className="w-full" disabled={!canSubmit} onClick={submit}>Submit attempt</Button>
        ) : (
          <div className="space-y-3">
            <Card className="p-4 bg-emerald-50 border-emerald-200">
              <p className="font-bold text-emerald-800">Nice work! You completed the roleplay.</p>
              <p className="text-sm text-emerald-700 mt-1">Feedback is supportive and self-guided in this prototype — check the reflection points below, then compare with the sample response.</p>
            </Card>
            <Card className="p-4">
              <h3 className="text-sm font-bold text-slate-800 mb-2">Self-check</h3>
              <div className="space-y-1.5">
                {r.guidedPrompts.map((p, i) => (
                  <label key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <input type="checkbox" checked={!!selfChecks[i]} onChange={(e) => setSelfChecks((s) => ({ ...s, [i]: e.target.checked }))} className="mt-0.5" />
                    <span>{p}</span>
                  </label>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-sm font-bold text-slate-800 mb-1">Sample response (compare, don't copy)</h3>
              <p className="text-sm text-slate-600 italic">“{r.sampleResponse}”</p>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}