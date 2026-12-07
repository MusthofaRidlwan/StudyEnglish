import { Card, Icon, PageHeader, Pill, ProgressBar, type IconName } from '../components'
import { challenges, listeningActivities, pronunciationSets, roleplays, vocabEntries } from '../data'
import { formatDate } from '../lib'
import { navigate } from '../router'
import { useApp } from '../store'

export function Progress() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  const mods: { key: string; label: string; total: number; done: number; icon: IconName }[] = [
    { key: 'listening', label: 'Listening', total: listeningActivities.length, done: listeningActivities.filter((a) => done.has(a.id)).length, icon: 'headphones' },
    { key: 'speaking', label: 'Speaking', total: roleplays.length, done: roleplays.filter((r) => done.has(r.id)).length, icon: 'mic' },
    { key: 'pronunciation', label: 'Pronunciation', total: pronunciationSets.length, done: pronunciationSets.filter((p) => done.has(p.id)).length, icon: 'wave' },
    { key: 'challenge', label: 'Challenges', total: challenges.length, done: challenges.filter((c) => done.has(c.id)).length, icon: 'trophy' },
    { key: 'vocabulary', label: 'Words saved', total: vocabEntries.length, done: state.savedVocab.length, icon: 'cards' },
  ]

  const badges = [
    { name: 'First Listen', desc: 'Complete a listening activity', earned: state.attempts.some((a) => a.module === 'listening') },
    { name: 'First Speak', desc: 'Complete a speaking activity', earned: state.attempts.some((a) => a.module === 'speaking') },
    { name: 'Word Collector', desc: 'Save 5 words', earned: state.savedVocab.length >= 5 },
    { name: 'Clear Voice', desc: 'Complete a pronunciation practice', earned: state.attempts.some((a) => a.module === 'pronunciation') },
    { name: 'Challenger', desc: 'Complete a challenge', earned: state.attempts.some((a) => a.module === 'challenge') },
    { name: 'On a Roll', desc: '3-day streak', earned: state.streak >= 3 },
    { name: 'All-Rounder', desc: 'Try every module type', earned: new Set(state.attempts.map((a) => a.module)).size >= 5 },
  ]

  return (
    <div>
      <PageHeader title="My Progress" subtitle="Your learning journey on this device" />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
        <div className="grid grid-cols-3 gap-3">
          <Card className="p-3 text-center"><Icon name="star" className="w-5 h-5 mx-auto text-amber-500" /><p className="text-xl font-extrabold mt-1">{state.points}</p><p className="text-[10px] text-slate-500">Points</p></Card>
          <Card className="p-3 text-center"><Icon name="flame" className="w-5 h-5 mx-auto text-rose-500" /><p className="text-xl font-extrabold mt-1">{state.streak}</p><p className="text-[10px] text-slate-500">Day streak</p></Card>
          <Card className="p-3 text-center"><Icon name="check" className="w-5 h-5 mx-auto text-emerald-500" /><p className="text-xl font-extrabold mt-1">{new Set(state.attempts.map((a) => a.activityId)).size}</p><p className="text-[10px] text-slate-500">Completed</p></Card>
        </div>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Skill progress</h2>
          <div className="space-y-3">
            {mods.map((m) => (
              <Card key={m.key} className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon name={m.icon} className="w-4 h-4 text-indigo-600" />
                  <span className="text-sm font-semibold text-slate-800 flex-1">{m.label}</span>
                  <span className="text-xs text-slate-500">{m.done}/{m.total}</span>
                </div>
                <ProgressBar value={m.total ? (m.done / m.total) * 100 : 0} />
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Achievements</h2>
          <div className="grid grid-cols-2 gap-2">
            {badges.map((b) => (
              <Card key={b.name} className={`p-3 flex items-start gap-2 ${b.earned ? '' : 'opacity-50'}`}>
                <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${b.earned ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                  <Icon name={b.earned ? 'award' : 'lock'} className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800">{b.name}</p>
                  <p className="text-[10px] text-slate-500">{b.desc}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Activity history</h2>
          {state.attempts.length === 0 ? (
            <Card className="p-4 text-sm text-slate-500">No completed activities yet. Start from Home.</Card>
          ) : (
            <div className="space-y-2">
              {state.attempts.map((a) => (
                <Card key={a.id} className="p-3 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><Icon name="check" className="w-4 h-4" /></span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{a.title}</p>
                    <p className="text-xs text-slate-500 capitalize">{a.module} · {formatDate(a.completedAt)}{a.score !== undefined && a.total ? ` · ${a.score}/${a.total}` : ''}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>

        <div className="pb-2">
          <Pill tone="slate"><Icon name="info" className="w-3 h-3" /> Progress is stored on this device only.</Pill>
          <button onClick={() => navigate('/vocabulary')} className="text-xs text-indigo-600 font-semibold mt-2 block">Go to saved vocabulary →</button>
        </div>
      </div>
    </div>
  )
}