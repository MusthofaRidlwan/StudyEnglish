import { useState } from 'react'
import { Button, Card, Icon, Pill, ProgressBar } from '../components'
import { challenges, listeningActivities, pronunciationSets, roleplays } from '../data'
import { navigate } from '../router'
import { useApp } from '../store'

type Tab = 'overview' | 'students' | 'assignments' | 'library'

const allActivities = [
  ...listeningActivities.map((a) => ({ id: a.id, title: a.title, module: 'listening' as const, meta: `${a.level} · ${a.minutes} min` })),
  ...roleplays.map((r) => ({ id: r.id, title: r.title, module: 'speaking' as const, meta: `${r.level} · ${r.minutes} min` })),
  ...pronunciationSets.map((p) => ({ id: p.id, title: p.title, module: 'pronunciation' as const, meta: p.type })),
  ...challenges.map((c) => ({ id: c.id, title: c.title, module: 'challenge' as const, meta: `${c.minutes} min` })),
]

export function TeacherApp({ route }: { route: string }) {
  const { state, addAssignment, signOut } = useApp()
  const parts = route.split('/').filter(Boolean)
  const tab = (parts[1] as Tab) || 'overview'

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-indigo-700 text-white">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-xs">Teacher dashboard · demo</p>
              <h1 className="text-lg font-extrabold">Speak &amp; Listen</h1>
            </div>
            <Button variant="secondary" size="sm" onClick={signOut}>Sign out</Button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {(['overview', 'students', 'assignments', 'library'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => navigate(`/teacher/${t}`)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${tab === t ? 'bg-white text-indigo-700' : 'bg-white/10 text-white'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-5 space-y-4">
        <Card className="p-3 bg-amber-50 border-amber-200 text-xs text-amber-800 flex items-start gap-2">
          <Icon name="info" className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Demo mode: teacher and student data live on this device only. Assignments you create here are visible to the student account on this same device. No data is uploaded.
          </span>
        </Card>

        {tab === 'overview' && <Overview />}
        {tab === 'students' && <Students />}
        {tab === 'assignments' && <Assignments onAdd={addAssignment} />}
        {tab === 'library' && <Library onAdd={addAssignment} />}
      </main>
    </div>
  )
}

function Overview() {
  const { state } = useApp()
  const completed = state.attempts.filter((a) => a.module === 'listening' || a.module === 'speaking').length
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        <Card className="p-3 text-center"><p className="text-2xl font-extrabold">{state.assignments.length}</p><p className="text-[10px] text-slate-500">Assignments</p></Card>
        <Card className="p-3 text-center"><p className="text-2xl font-extrabold">{completed}</p><p className="text-[10px] text-slate-500">Core completions</p></Card>
        <Card className="p-3 text-center"><p className="text-2xl font-extrabold">{state.points}</p><p className="text-[10px] text-slate-500">Student points</p></Card>
      </div>
      <Card className="p-4">
        <p className="text-sm font-semibold text-slate-800 mb-1">How to use this demo</p>
        <ul className="text-xs text-slate-600 space-y-1 list-disc pl-4">
          <li>Sign out, choose “I'm a student”, and complete an activity.</li>
          <li>Sign back in as teacher to see the completion reflected here.</li>
          <li>Create assignments in the Assignments tab — the student will see them on Home.</li>
        </ul>
      </Card>
    </div>
  )
}

function Students() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  if (!state.onboarded && !state.name) {
    return <Card className="p-4 text-sm text-slate-500">No student profile on this device yet. Sign in as a student first.</Card>
  }
  const rows = [
    { label: 'Listening', done: listeningActivities.filter((a) => done.has(a.id)).length, total: listeningActivities.length },
    { label: 'Speaking', done: roleplays.filter((r) => done.has(r.id)).length, total: roleplays.length },
    { label: 'Pronunciation', done: pronunciationSets.filter((p) => done.has(p.id)).length, total: pronunciationSets.length },
    { label: 'Challenges', done: challenges.filter((c) => done.has(c.id)).length, total: challenges.length },
  ]
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
          {(state.name || 'L').slice(0, 1).toUpperCase()}
        </span>
        <div className="flex-1">
          <p className="font-bold text-slate-900">{state.name || 'Learner'}</p>
          <p className="text-xs text-slate-500 capitalize">{state.pathway} pathway · {state.streak}-day streak</p>
        </div>
        <Pill tone="emerald">{state.points} pts</Pill>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex justify-between text-xs text-slate-600 mb-1"><span>{r.label}</span><span>{r.done}/{r.total}</span></div>
            <ProgressBar value={r.total ? (r.done / r.total) * 100 : 0} />
          </div>
        ))}
      </div>
    </Card>
  )
}

function Assignments({ onAdd }: { onAdd: (a: { activityId: string; title: string; instructions: string; due: string }) => void }) {
  const { state } = useApp()
  const [activityId, setActivityId] = useState(allActivities[0]?.id || '')
  const [instructions, setInstructions] = useState('Complete this activity and submit your response.')
  const [due, setDue] = useState('')
  const done = new Set(state.attempts.map((a) => a.activityId))

  return (
    <div className="space-y-3">
      <Card className="p-4 space-y-2">
        <p className="text-sm font-semibold text-slate-800">Create assignment</p>
        <select value={activityId} onChange={(e) => setActivityId(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white">
          {allActivities.map((a) => <option key={a.id} value={a.id}>{a.title} — {a.module}</option>)}
        </select>
        <input value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Instructions" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white" />
        <input type="date" value={due} onChange={(e) => setDue(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white" />
        <Button
          className="w-full"
          onClick={() => {
            const a = allActivities.find((x) => x.id === activityId)
            if (!a) return
            onAdd({ activityId, title: a.title, instructions, due })
          }}
        >
          Create assignment
        </Button>
      </Card>

      <div className="space-y-2">
        {state.assignments.length === 0 ? (
          <Card className="p-4 text-sm text-slate-500">No assignments yet.</Card>
        ) : (
          state.assignments.map((a) => (
            <Card key={a.id} className="p-4">
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <p className="font-semibold text-slate-800 text-sm">{a.title}</p>
                  <p className="text-xs text-slate-500">{a.instructions}</p>
                  {a.due && <p className="text-xs text-slate-400 mt-1">Due {a.due}</p>}
                </div>
                {done.has(a.activityId) ? <Pill tone="emerald">Completed</Pill> : <Pill tone="amber">Pending</Pill>}
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}

function Library({ onAdd }: { onAdd: (a: { activityId: string; title: string; instructions: string; due: string }) => void }) {
  const [created, setCreated] = useState<string | null>(null)
  return (
    <div className="space-y-2">
      {allActivities.map((a) => (
        <Card key={a.id} className="p-3 flex items-center gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate">{a.title}</p>
            <p className="text-xs text-slate-500 capitalize">{a.module} · {a.meta}</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              onAdd({ activityId: a.id, title: a.title, instructions: 'Complete this activity.', due: '' })
              setCreated(a.id)
            }}
          >
            {created === a.id ? 'Assigned' : 'Assign'}
          </Button>
        </Card>
      ))}
    </div>
  )
}