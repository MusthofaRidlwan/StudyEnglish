import React from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Card, Icon, ListCard, Page, PageHeader, Pill, ProgressBar, SectionTitle, moduleIcon, moduleTone, toneSoft, type IconName, type Tone } from '../components'
import { catalog, catalogById, completedIds, moduleLabel } from '../catalog'
import { challenges, vocabEntries } from '../data'
import { effectiveStreak, formatDate, formatDue, isOverdue, stagger } from '../lib'
import { AnimatedNumber } from '../ui-polish'
import type { AppState, ModuleKey } from '../types'

function recommend(state: AppState) {
  const done = completedIds(state)
  const order: ModuleKey[] =
    state.pathway === 'speaking' ? ['speaking', 'pronunciation', 'listening', 'challenge']
    : state.pathway === 'listening' ? ['listening', 'challenge', 'speaking', 'pronunciation']
    : ['listening', 'speaking', 'pronunciation', 'challenge']
  for (const m of order) {
    const next = catalog.find((c) => c.module === m && !done.has(c.id))
    if (next) return next
  }
  return catalog[0]
}

export function Home() {
  const { state } = useApp()
  const done = completedIds(state)
  const next = recommend(state)
  const allDone = done.size >= catalog.length
  const streak = effectiveStreak(state)
  const mission = challenges[new Date().getDate() % challenges.length]
  const pending = state.assignments.filter((a) => !done.has(a.activityId))
  const finished = state.assignments.length - pending.length
  const pct = Math.round((done.size / catalog.length) * 100)
  const hour = new Date().getHours()
  const greeting = hour < 11 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  const stats: { label: string; value: number; icon: IconName }[] = [
    { label: 'Streak', value: streak, icon: 'flame' },
    { label: 'Points', value: state.points, icon: 'star' },
    { label: 'Saved words', value: state.savedVocab.length, icon: 'cards' },
  ]

  const skills: { key: string; title: string; icon: IconName; tone: Tone; path: string }[] = [
    { key: 'listening', title: 'Listening', icon: 'headphones', tone: 'sky', path: '/listening' },
    { key: 'speaking', title: 'Speaking', icon: 'mic', tone: 'rose', path: '/speaking' },
    { key: 'vocabulary', title: 'Vocabulary', icon: 'cards', tone: 'emerald', path: '/vocabulary' },
    { key: 'pronunciation', title: 'Pronunciation', icon: 'wave', tone: 'violet', path: '/pronunciation' },
  ]

  return (
    <div>
      <div className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 text-white pt-safe rounded-b-[32px] shadow-card">
        <div aria-hidden className="absolute -top-16 -right-10 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden className="absolute -bottom-20 -left-10 w-52 h-52 rounded-full bg-fuchsia-400/20 blur-3xl" />
        <div className="relative max-w-2xl mx-auto px-5 pt-6 pb-7">
          <p className="text-indigo-100 text-sm font-medium animate-fade-up">{greeting} 👋</p>
          <h1 className="text-[28px] leading-tight font-extrabold tracking-tight animate-fade-up" style={stagger(1)}>{state.name || 'Student'}</h1>
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {stats.map((s, i) => (
              <div key={s.label} className="rounded-2xl bg-white/15 ring-1 ring-white/20 backdrop-blur px-3 py-3 animate-slide-up" style={stagger(i + 2)}>
                <Icon name={s.icon} className="w-4 h-4 text-amber-200" />
                <p className="text-2xl font-extrabold leading-none mt-2"><AnimatedNumber value={s.value} /></p>
                <p className="text-[11px] text-indigo-100 mt-1 font-semibold">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Page className="pt-6 space-y-6">
        {pending.length > 0 && (
          <section className="animate-slide-up" style={stagger(1)}>
            <SectionTitle action={<Pill tone="amber">{pending.length} to do</Pill>}>From your teacher</SectionTitle>
            <div className="space-y-2.5">
              {pending.slice(0, 3).map((a, i) => {
                const item = catalogById.get(a.activityId)
                const late = isOverdue(a.due)
                return (
                  <Card key={a.id} onClick={() => item && navigate(item.href)} className="p-3.5 animate-slide-up" style={stagger(i)}>
                    <div className="flex items-center gap-3.5">
                      <span className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${toneSoft(item ? moduleTone[item.module] : 'amber')}`}>
                        <Icon name={item ? moduleIcon[item.module] : 'star'} className="w-6 h-6" />
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold leading-snug">{a.title}</p>
                        {a.instructions && <p className="text-[13px] text-slate-500 mt-0.5 line-clamp-2">{a.instructions}</p>}
                        {a.due && <div className="mt-1.5"><Pill tone={late ? 'rose' : 'amber'}><Icon name="calendar" className="w-3 h-3" />{late ? 'Overdue · ' : 'Due '}{formatDue(a.due)}</Pill></div>}
                      </div>
                      <Icon name="right" className="w-4 h-4 text-slate-300" />
                    </div>
                  </Card>
                )
              })}
              {pending.length > 3 && <p className="text-xs text-slate-400 text-center">+{pending.length - 3} more assignments</p>}
            </div>
          </section>
        )}
        {pending.length === 0 && finished > 0 && (
          <Card as="div" className="p-3.5 flex items-center gap-3 animate-slide-up">
            <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Icon name="check" /></span>
            <p className="text-sm font-semibold text-slate-700">All teacher assignments done — great work!</p>
          </Card>
        )}

        <section className="animate-slide-up" style={stagger(2)}>
          <SectionTitle>{allDone ? 'Practise again' : 'Continue learning'}</SectionTitle>
          <button
            onClick={() => navigate(next.href)}
            className="w-full text-left rounded-3xl bg-white border border-slate-200/70 shadow-card p-4 transition-all duration-200 ease-spring active:scale-[.98]"
          >
            <div className="flex items-center gap-3.5">
              <span className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 ${toneSoft(moduleTone[next.module])}`}>
                <Icon name={moduleIcon[next.module]} className="w-7 h-7" />
              </span>
              <div className="flex-1 min-w-0">
                <Pill tone={moduleTone[next.module]}>{moduleLabel[next.module]}</Pill>
                <p className="font-extrabold text-[17px] leading-snug mt-1">{next.title}</p>
                <p className="text-[13px] text-slate-500">{next.meta}</p>
              </div>
              <span className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center shadow-glow shrink-0"><Icon name="play" className="w-4 h-4 ml-0.5" /></span>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <ProgressBar value={pct} className="flex-1" />
              <span className="text-xs font-bold text-slate-500 tabular-nums">{done.size}/{catalog.length} done</span>
            </div>
          </button>
        </section>

        <section className="animate-slide-up" style={stagger(3)}>
          <SectionTitle>Today’s mission</SectionTitle>
          <button
            onClick={() => navigate(`/challenges/${mission.id}`)}
            className="w-full text-left rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white p-4 shadow-[0_12px_28px_-12px_rgba(245,158,11,.7)] transition-all duration-200 ease-spring active:scale-[.98]"
          >
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-white/25 flex items-center justify-center shrink-0"><Icon name="trophy" className="w-6 h-6" /></span>
              <div className="flex-1 min-w-0">
                <p className="font-extrabold leading-snug">{mission.title}</p>
                <p className="text-sm text-white/90 mt-0.5 leading-snug">{mission.description}</p>
              </div>
              <Icon name="right" className="w-5 h-5 text-white/80" />
            </div>
          </button>
        </section>

        <section>
          <SectionTitle>Practise a skill</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            {skills.map((s, i) => (
              <Card key={s.key} onClick={() => navigate(s.path)} className="p-4 animate-slide-up" style={stagger(i, 200)}>
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center ${toneSoft(s.tone)}`}><Icon name={s.icon} className="w-6 h-6" /></span>
                <p className="font-extrabold mt-3">{s.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {s.key === 'vocabulary' ? `${vocabEntries.length} words` : `${catalog.filter((c) => c.module === s.key).length} activities`}
                </p>
              </Card>
            ))}
          </div>
        </section>

        {state.attempts.length > 0 && (
          <section className="animate-slide-up">
            <SectionTitle>Recent activity</SectionTitle>
            <Card as="div" className="divide-y divide-slate-100 overflow-hidden">
              {state.attempts.slice(0, 4).map((a) => (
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
          </section>
        )}
      </Page>
    </div>
  )
}

export function Learn() {
  const { state } = useApp()
  const done = completedIds(state)
  const doneBy = (m: ModuleKey) => catalog.filter((c) => c.module === m && done.has(c.id)).length
  const totalBy = (m: ModuleKey) => catalog.filter((c) => c.module === m).length
  const items: { title: string; desc: string; icon: IconName; tone: Tone; path: string; mod: ModuleKey }[] = [
    { title: 'Listening', desc: 'Audio missions with comprehension questions', icon: 'headphones', tone: 'sky', path: '/listening', mod: 'listening' },
    { title: 'Speaking', desc: 'Roleplays and free speaking practice', icon: 'mic', tone: 'rose', path: '/speaking', mod: 'speaking' },
    { title: 'Vocabulary', desc: `${vocabEntries.length} useful words with flashcards`, icon: 'cards', tone: 'emerald', path: '/vocabulary', mod: 'vocabulary' },
    { title: 'Pronunciation', desc: 'Minimal pairs, word stress and sentences', icon: 'wave', tone: 'violet', path: '/pronunciation', mod: 'pronunciation' },
  ]
  return (
    <div>
      <PageHeader title="Learn" subtitle="Choose a skill to practise" />
      <Page className="space-y-3">
        {items.map((it, i) => (
          <ListCard
            key={it.title}
            index={i}
            icon={it.icon}
            tone={it.tone}
            title={it.title}
            subtitle={it.desc}
            onClick={() => navigate(it.path)}
            pills={it.mod !== 'vocabulary' ? <Pill tone={it.tone}>{doneBy(it.mod)}/{totalBy(it.mod)} completed</Pill> : <Pill tone="emerald">{state.savedVocab.length} saved</Pill>}
          />
        ))}
      </Page>
    </div>
  )
}
