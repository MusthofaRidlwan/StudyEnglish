import { Card, Icon, type IconName, Pill, ProgressBar, EmptyState, toneBg } from '../components'
import { challenges, listeningActivities, pronunciationSets, roleplays } from '../data'
import { formatDate } from '../lib'
import { navigate } from '../router'
import { useApp } from '../store'
import type { AppState, ModuleKey } from '../types'

type Rec = { module: ModuleKey; id: string; title: string; subtitle: string; href: string }

function allItems(): Rec[] {
  return [
    ...listeningActivities.map((a) => ({ module: 'listening' as const, id: a.id, title: a.title, subtitle: `Listening · ${a.level} · ${a.minutes} min`, href: `/listening/${a.id}` })),
    ...roleplays.map((r) => ({ module: 'speaking' as const, id: r.id, title: r.title, subtitle: `Speaking · ${r.level} · ${r.minutes} min`, href: `/speaking/${r.id}` })),
    ...pronunciationSets.map((p) => ({ module: 'pronunciation' as const, id: p.id, title: p.title, subtitle: `Pronunciation · ${p.type}`, href: `/pronunciation/${p.id}` })),
    ...challenges.map((c) => ({ module: 'challenge' as const, id: c.id, title: c.title, subtitle: `Challenge · ${c.minutes} min`, href: `/challenges/${c.id}` })),
  ]
}

export function recommend(state: AppState): Rec {
  const done = new Set(state.attempts.map((a) => a.activityId))
  const items = allItems()
  const pref: ModuleKey[] =
    state.pathway === 'speaking'
      ? ['speaking', 'pronunciation', 'listening', 'challenge']
      : state.pathway === 'listening'
      ? ['listening', 'challenge', 'speaking', 'pronunciation']
      : ['listening', 'speaking', 'challenge', 'pronunciation']
  for (const m of pref) {
    const found = items.find((i) => i.module === m && !done.has(i.id))
    if (found) return found
  }
  return items.find((i) => !done.has(i.id)) || items[0]
}

function Stat({ label, value, icon }: { label: string; value: React.ReactNode; icon: IconName }) {
  return (
    <div className="bg-white/10 rounded-xl p-2.5 text-center">
      <Icon name={icon} className="w-4 h-4 mx-auto text-indigo-200" />
      <p className="text-lg font-bold leading-tight">{value}</p>
      <p className="text-[10px] text-indigo-200">{label}</p>
    </div>
  )
}

function SkillCard({ title, desc, icon, href, tone }: { title: string; desc: string; icon: IconName; href: string; tone: string }) {
  return (
    <button onClick={() => navigate(href)} className="text-left bg-white rounded-2xl border border-slate-200 p-4 shadow-sm active:scale-[.99] transition">
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${toneBg(tone)}`}><Icon name={icon} /></span>
      <p className="mt-3 font-bold text-slate-900 text-sm">{title}</p>
      <p className="text-xs text-slate-500">{desc}</p>
    </button>
  )
}

export function Home() {
  const { state } = useApp()
  const rec = recommend(state)
  const mission = challenges[new Date().getDate() % challenges.length]
  const completedCount = new Set(state.attempts.map((a) => a.activityId)).size
  const total = allItems().length

  return (
    <div>
      <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 text-white">
        <div className="max-w-2xl mx-auto px-5 pt-8 pb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-200 text-sm">Good to see you,</p>
              <h1 className="text-2xl font-extrabold">{state.name || 'Learner'}</h1>
            </div>
            <Pill tone="indigo">
              <Icon name="sparkles" className="w-3 h-3" />
              {state.pathway === 'speaking' ? 'Speaking Focus' : state.pathway === 'listening' ? 'Listening Focus' : 'Balanced'}
            </Pill>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2">
            <Stat label="Points" value={state.points} icon="star" />
            <Stat label="Streak" value={state.streak} icon="flame" />
            <Stat label="Done" value={`${completedCount}/${total}`} icon="check" />
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Continue learning</h2>
          <Card onClick={() => navigate(rec.href)} className="p-4 flex items-center gap-3">
            <span className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <Icon name={rec.module === 'speaking' ? 'mic' : rec.module === 'listening' ? 'headphones' : rec.module === 'pronunciation' ? 'wave' : 'trophy'} />
            </span>
            <span className="flex-1">
              <span className="block font-bold text-slate-900">{rec.title}</span>
              <span className="block text-xs text-slate-500">{rec.subtitle}</span>
            </span>
            <Icon name="right" className="text-slate-400" />
          </Card>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Today's mission</h2>
          <Card onClick={() => navigate(`/challenges/${mission.id}`)} className="p-4 bg-amber-50 border-amber-200 flex items-center gap-3">
            <span className="w-12 h-12 rounded-xl bg-amber-500 text-white flex items-center justify-center"><Icon name="trophy" /></span>
            <span className="flex-1">
              <span className="block font-bold text-slate-900">{mission.title}</span>
              <span className="block text-xs text-slate-600">{mission.description}</span>
            </span>
            <Icon name="right" className="text-amber-500" />
          </Card>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Practise by skill</h2>
          <div className="grid grid-cols-2 gap-3">
            <SkillCard title="Listening Lab" desc="Audio & quizzes" icon="headphones" href="/listening" tone="sky" />
            <SkillCard title="Speaking Studio" desc="Roleplays & recording" icon="mic" href="/speaking" tone="rose" />
            <SkillCard title="Vocabulary Bank" desc="Words in context" icon="cards" href="/vocabulary" tone="emerald" />
            <SkillCard title="Pronunciation" desc="Sounds & stress" icon="wave" href="/pronunciation" tone="violet" />
          </div>
        </section>

        <section>
          <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wide mb-2">Recent activity</h2>
          {state.attempts.length === 0 ? (
            <EmptyState title="No activity yet" desc="Complete a listening or speaking activity to see your progress here." />
          ) : (
            <div className="space-y-2">
              {state.attempts.slice(0, 3).map((a) => (
                <Card key={a.id} className="p-3 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center"><Icon name="check" className="w-4 h-4" /></span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-800 truncate">{a.title}</p>
                    <p className="text-xs text-slate-500 capitalize">{a.module} · {formatDate(a.completedAt)}</p>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export function Learn() {
  const { state } = useApp()
  const items = [
    { title: 'Listening Lab', desc: 'Listen to conversations, answer questions, reveal the transcript.', icon: 'headphones' as IconName, href: '/listening', tone: 'sky', meta: `${listeningActivities.length} activities` },
    { title: 'Speaking Studio', desc: 'Guided and free roleplay. Record or type your response.', icon: 'mic' as IconName, href: '/speaking', tone: 'rose', meta: `${roleplays.length} roleplays` },
    { title: 'Vocabulary Bank', desc: 'Topic words with meanings, examples and review.', icon: 'cards' as IconName, href: '/vocabulary', tone: 'emerald', meta: `${state.savedVocab.length} saved` },
    { title: 'Pronunciation Corner', desc: 'Minimal pairs, word stress and sentence practice.', icon: 'wave' as IconName, href: '/pronunciation', tone: 'violet', meta: `${pronunciationSets.length} sets` },
  ]
  return (
    <div>
      <div className="max-w-2xl mx-auto px-5 pt-8 pb-2">
        <h1 className="text-2xl font-extrabold text-slate-900">Learn</h1>
        <p className="text-sm text-slate-500">Choose a skill. All modules are open to everyone.</p>
      </div>
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        {items.map((i) => (
          <Card key={i.href} onClick={() => navigate(i.href)} className="p-4 flex items-center gap-3">
            <span className={`w-12 h-12 rounded-xl flex items-center justify-center ${toneBg(i.tone)}`}><Icon name={i.icon} /></span>
            <span className="flex-1">
              <span className="block font-bold text-slate-900">{i.title}</span>
              <span className="block text-xs text-slate-500">{i.desc}</span>
              <Pill>{i.meta}</Pill>
            </span>
            <Icon name="right" className="text-slate-400" />
          </Card>
        ))}
        <div className="pt-2">
          <ProgressBar value={Math.min(100, state.points)} />
          <p className="text-xs text-slate-400 mt-1 text-center">{state.points} points · {state.streak}-day streak</p>
        </div>
      </div>
    </div>
  )
}