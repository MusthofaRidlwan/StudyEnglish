import React, { useMemo, useState } from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Button, Card, ConfirmSheet, EmptyState, Icon, Page, PageHeader, Pill, ProgressBar, SectionTitle, Segmented, moduleIcon, moduleTone, toneSoft } from '../components'
import { catalog, catalogById, completedIds, moduleLabel } from '../catalog'
import { effectiveStreak, formatDate, formatDue, isOverdue, stagger } from '../lib'
import { AnimatedNumber } from '../ui-polish'
import type { ModuleKey } from '../types'

type Tab = 'overview' | 'student' | 'assign' | 'library'
const TABS: { value: Tab; label: string }[] = [
  { value: 'overview', label: 'Overview' },
  { value: 'student', label: 'Student' },
  { value: 'assign', label: 'Assign' },
  { value: 'library', label: 'Library' },
]

export function TeacherApp({ route }: { route: string }) {
  const { signOut } = useApp()
  const parts = route.split('/').filter(Boolean)
  const tab: Tab = parts[0] === 'teacher' && TABS.some((t) => t.value === parts[1]) ? (parts[1] as Tab) : 'overview'

  return (
    <div className="min-h-[100dvh] pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))]">
      <PageHeader
        title="Teacher dashboard"
        subtitle="Speak & Listen"
        right={<Button size="sm" variant="secondary" className="mr-1" onClick={signOut}>Sign out</Button>}
      />
      <div className="sticky top-[calc(59px+env(safe-area-inset-top,0px))] z-10 bg-slate-50/90 backdrop-blur-xl">
        <div className="max-w-2xl mx-auto px-4 py-2.5">
          <Segmented options={TABS} value={tab} onChange={(t) => navigate(`/teacher/${t}`)} />
        </div>
      </div>
      <Page key={tab} className="animate-fade-up">
        {tab === 'overview' && <Overview />}
        {tab === 'student' && <StudentView />}
        {tab === 'assign' && <Assign />}
        {tab === 'library' && <Library />}
      </Page>
    </div>
  )
}

function useStats() {
  const { state } = useApp()
  const done = completedIds(state)
  const scored = state.attempts.filter((a) => a.score !== undefined && a.total)
  const avg = scored.length ? Math.round((scored.reduce((s, a) => s + (a.score! / a.total!), 0) / scored.length) * 100) : 0
  return { state, done, avg, pct: Math.round((done.size / catalog.length) * 100), streak: effectiveStreak(state) }
}

function Overview() {
  const { state, done, avg, pct, streak } = useStats()
  const pending = state.assignments.filter((a) => !done.has(a.activityId)).length
  const tiles = [
    { label: 'Completion', value: pct, suffix: '%' },
    { label: 'Avg. quiz score', value: avg, suffix: '%' },
    { label: 'Streak (days)', value: streak, suffix: '' },
    { label: 'Open assignments', value: pending, suffix: '' },
  ]
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        {tiles.map((t, i) => (
          <Card as="div" key={t.label} className="p-4 animate-slide-up" style={stagger(i)}>
            <p className="text-3xl font-extrabold leading-none"><AnimatedNumber value={t.value} />{t.suffix}</p>
            <p className="text-xs text-slate-500 font-semibold mt-2">{t.label}</p>
          </Card>
        ))}
      </div>
      <Card as="div" className="p-4 flex gap-3 text-sm text-slate-600 leading-relaxed animate-slide-up" style={stagger(4)}>
        <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><Icon name="info" /></span>
        <p>This is a <b>local demo</b>: the teacher and student views share the data stored on this device. Create an assignment, sign out, continue as a student and complete it — it will show here as done.</p>
      </Card>
      <section>
        <SectionTitle>Recent attempts</SectionTitle>
        <AttemptList />
      </section>
    </div>
  )
}

function AttemptList() {
  const { state } = useApp()
  if (!state.attempts.length) return <EmptyState icon="chart" title="No attempts yet" text="Student activity will appear here." />
  return (
    <Card as="div" className="divide-y divide-slate-100 overflow-hidden">
      {state.attempts.slice(0, 8).map((a) => (
        <div key={a.id} className="flex items-center gap-3 px-4 py-3">
          <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${toneSoft(moduleTone[a.module])}`}><Icon name={moduleIcon[a.module]} className="w-[18px] h-[18px]" /></span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{a.title}</p>
            <p className="text-xs text-slate-400">{moduleLabel[a.module]} · {formatDate(a.completedAt)}</p>
          </div>
          {a.score !== undefined && a.total !== undefined && <Pill tone="emerald">{a.score}/{a.total}</Pill>}
        </div>
      ))}
    </Card>
  )
}

function StudentView() {
  const { state, done, pct, streak } = useStats()
  if (!state.onboarded && !state.attempts.length) {
    return <EmptyState icon="user" title="No student yet" text="Sign out and continue as a student to create a profile." />
  }
  const mods: ModuleKey[] = ['listening', 'speaking', 'pronunciation', 'challenge']
  return (
    <div className="space-y-5">
      <Card as="div" className="p-5 animate-slide-up">
        <div className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-xl font-extrabold flex items-center justify-center">{(state.name || 'S').charAt(0).toUpperCase()}</span>
          <div className="flex-1 min-w-0">
            <p className="text-lg font-extrabold truncate">{state.name || 'Student'}</p>
            <div className="flex gap-1.5 mt-1 flex-wrap"><Pill tone="indigo">{state.pathway}</Pill><Pill tone="amber">{state.points} pts</Pill><Pill tone="rose">{streak}-day streak</Pill></div>
          </div>
        </div>
        <div className="mt-4"><div className="flex justify-between text-xs font-bold text-slate-500 mb-1.5"><span>Overall completion</span><span>{pct}%</span></div><ProgressBar value={pct} /></div>
      </Card>
      <Card as="div" className="p-4 space-y-4 animate-slide-up" style={stagger(1)}>
        {mods.map((m) => {
          const tot = catalog.filter((c) => c.module === m).length
          const d = catalog.filter((c) => c.module === m && done.has(c.id)).length
          return (
            <div key={m}>
              <div className="flex justify-between mb-1.5 text-sm font-bold"><span>{moduleLabel[m]}</span><span className="text-xs text-slate-400 tabular-nums">{d}/{tot}</span></div>
              <ProgressBar value={(d / tot) * 100} tone={moduleTone[m]} />
            </div>
          )
        })}
        <p className="text-xs text-slate-500">Saved vocabulary: <b>{state.savedVocab.length}</b> words</p>
      </Card>
      <section><SectionTitle>Recent attempts</SectionTitle><AttemptList /></section>
    </div>
  )
}

function Assign() {
  const { state, addAssignment, removeAssignment } = useApp()
  const done = completedIds(state)
  const [activityId, setActivityId] = useState(catalog[0].id)
  const [instructions, setInstructions] = useState('')
  const [due, setDue] = useState('')
  const [removeId, setRemoveId] = useState<string | null>(null)
  const grouped = useMemo(() => (['listening', 'speaking', 'pronunciation', 'challenge'] as ModuleKey[]).map((m) => ({ m, items: catalog.filter((c) => c.module === m) })), [])

  function create() {
    const item = catalogById.get(activityId)
    if (!item) return
    addAssignment({ activityId, title: item.title, instructions: instructions.trim(), due })
    setInstructions('')
    setDue('')
  }

  return (
    <div className="space-y-6">
      <Card as="div" className="p-4 space-y-3 animate-slide-up">
        <SectionTitle>New assignment</SectionTitle>
        <label className="block">
          <span className="text-xs font-bold text-slate-500 px-1">Activity</span>
          <select className="field mt-1" value={activityId} onChange={(e) => setActivityId(e.target.value)}>
            {grouped.map((g) => (
              <optgroup key={g.m} label={moduleLabel[g.m]}>
                {g.items.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-500 px-1">Instructions (optional)</span>
          <textarea className="field mt-1 min-h-[84px] resize-y" value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Listen twice before answering." />
        </label>
        <label className="block">
          <span className="text-xs font-bold text-slate-500 px-1">Due date (optional)</span>
          <input type="date" className="field mt-1" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <Button full onClick={create}><Icon name="plus" className="w-4 h-4" />Create assignment</Button>
      </Card>

      <section>
        <SectionTitle>Assignments ({state.assignments.length})</SectionTitle>
        {state.assignments.length === 0 ? (
          <EmptyState icon="calendar" title="No assignments yet" text="Create one above — your student will see it on their Home screen." />
        ) : (
          <div className="space-y-2.5">
            {state.assignments.map((a, i) => {
              const isDone = done.has(a.activityId)
              const late = !isDone && isOverdue(a.due)
              return (
                <Card as="div" key={a.id} className="p-4 animate-slide-up" style={stagger(i)}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold leading-snug">{a.title}</p>
                      {a.instructions && <p className="text-sm text-slate-500 mt-0.5">{a.instructions}</p>}
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        <Pill tone={isDone ? 'emerald' : late ? 'rose' : 'amber'}>{isDone ? 'Completed' : late ? 'Overdue' : 'Pending'}</Pill>
                        {a.due && <Pill><Icon name="calendar" className="w-3 h-3" />{formatDue(a.due)}</Pill>}
                      </div>
                    </div>
                    <button onClick={() => setRemoveId(a.id)} aria-label="Delete assignment" className="w-11 h-11 -mr-2 -mt-1 rounded-full flex items-center justify-center text-slate-400 active:bg-rose-50 active:text-rose-500 transition-colors">
                      <Icon name="trash" className="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>
      {removeId && (
        <ConfirmSheet title="Delete assignment?" text="The student will no longer see it on their Home screen." confirmLabel="Delete" onConfirm={() => removeAssignment(removeId)} onClose={() => setRemoveId(null)} />
      )}
    </div>
  )
}

function Library() {
  const { state, addAssignment } = useApp()
  const done = completedIds(state)
  const open = new Set(state.assignments.filter((a) => !done.has(a.activityId)).map((a) => a.activityId))
  return (
    <div className="space-y-6">
      {(['listening', 'speaking', 'pronunciation', 'challenge'] as ModuleKey[]).map((m) => (
        <section key={m}>
          <SectionTitle>{moduleLabel[m]}</SectionTitle>
          <Card as="div" className="divide-y divide-slate-100 overflow-hidden">
            {catalog.filter((c) => c.module === m).map((c) => (
              <div key={c.id} className="flex items-center gap-3 px-4 py-3">
                <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${toneSoft(moduleTone[m])}`}><Icon name={moduleIcon[m]} className="w-[18px] h-[18px]" /></span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{c.title}</p>
                  <p className="text-xs text-slate-400">{c.meta}</p>
                </div>
                {open.has(c.id)
                  ? <Pill tone="amber">Assigned</Pill>
                  : <Button size="sm" variant="soft" onClick={() => addAssignment({ activityId: c.id, title: c.title, instructions: '', due: '' })}>Assign</Button>}
              </div>
            ))}
          </Card>
        </section>
      ))}
    </div>
  )
}
