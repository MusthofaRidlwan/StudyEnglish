import React from 'react'
import { useApp } from '../store'
import { Card, EmptyState, Icon, Page, PageHeader, Pill, ProgressBar, SectionTitle, moduleIcon, moduleTone, toneSoft, type IconName, type Tone } from '../components'
import { catalog, completedIds, moduleLabel } from '../catalog'
import { vocabEntries } from '../data'
import { effectiveStreak, formatDate, stagger } from '../lib'
import { AnimatedNumber } from '../ui-polish'
import type { ModuleKey } from '../types'

export function Progress() {
  const { state } = useApp()
  const done = completedIds(state)
  const streak = effectiveStreak(state)
  const count = (m: ModuleKey) => catalog.filter((c) => c.module === m && done.has(c.id)).length
  const total = (m: ModuleKey) => catalog.filter((c) => c.module === m).length
  const modulesTried = new Set(state.attempts.map((a) => a.module)).size

  const bars: { key: ModuleKey; value: number; label: string }[] = [
    { key: 'listening', value: (count('listening') / total('listening')) * 100, label: `${count('listening')}/${total('listening')}` },
    { key: 'speaking', value: (count('speaking') / total('speaking')) * 100, label: `${count('speaking')}/${total('speaking')}` },
    { key: 'pronunciation', value: (count('pronunciation') / total('pronunciation')) * 100, label: `${count('pronunciation')}/${total('pronunciation')}` },
    { key: 'challenge', value: (count('challenge') / total('challenge')) * 100, label: `${count('challenge')}/${total('challenge')}` },
    { key: 'vocabulary', value: (state.savedVocab.length / vocabEntries.length) * 100, label: `${state.savedVocab.length} saved` },
  ]

  const badges: { title: string; desc: string; icon: IconName; tone: Tone; earned: boolean }[] = [
    { title: 'First Step', desc: 'Complete your first activity', icon: 'sparkles', tone: 'indigo', earned: state.attempts.length >= 1 },
    { title: 'Word Collector', desc: 'Save 10 words', icon: 'cards', tone: 'emerald', earned: state.savedVocab.length >= 10 },
    { title: 'Listening Star', desc: 'Finish 2 listening missions', icon: 'headphones', tone: 'sky', earned: count('listening') >= 2 },
    { title: 'Speaking Hero', desc: 'Finish 2 roleplays', icon: 'mic', tone: 'rose', earned: count('speaking') >= 2 },
    { title: 'On Fire', desc: 'Reach a 3-day streak', icon: 'flame', tone: 'amber', earned: streak >= 3 },
    { title: 'Challenger', desc: 'Complete 3 challenges', icon: 'trophy', tone: 'amber', earned: count('challenge') >= 3 },
    { title: 'All-Rounder', desc: 'Try every module', icon: 'award', tone: 'violet', earned: modulesTried >= 5 },
  ]
  const earned = badges.filter((b) => b.earned).length

  return (
    <div>
      <PageHeader title="Progress" subtitle="Your learning journey" />
      <Page className="space-y-6">
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { label: 'Points', value: state.points, icon: 'star' as IconName, tone: 'amber' as Tone },
            { label: 'Streak', value: streak, icon: 'flame' as IconName, tone: 'rose' as Tone },
            { label: 'Done', value: done.size, icon: 'check' as IconName, tone: 'emerald' as Tone },
          ].map((s, i) => (
            <Card as="div" key={s.label} className="p-3.5 animate-slide-up" style={stagger(i)}>
              <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${toneSoft(s.tone)}`}><Icon name={s.icon} className="w-[18px] h-[18px]" /></span>
              <p className="text-2xl font-extrabold mt-2.5 leading-none"><AnimatedNumber value={s.value} /></p>
              <p className="text-xs text-slate-500 font-semibold mt-1">{s.label}</p>
            </Card>
          ))}
        </div>

        <section>
          <SectionTitle>By skill</SectionTitle>
          <Card as="div" className="p-4 space-y-4 animate-slide-up" style={stagger(2)}>
            {bars.map((b) => (
              <div key={b.key}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-2 text-sm font-bold"><Icon name={moduleIcon[b.key]} className={`w-4 h-4 ${toneSoft(moduleTone[b.key]).split(' ')[1]}`} />{moduleLabel[b.key]}</span>
                  <span className="text-xs font-bold text-slate-400 tabular-nums">{b.label}</span>
                </div>
                <ProgressBar value={b.value} tone={moduleTone[b.key]} />
              </div>
            ))}
          </Card>
        </section>

        <section>
          <SectionTitle action={<Pill tone="amber">{earned}/{badges.length} earned</Pill>}>Badges</SectionTitle>
          <div className="grid grid-cols-2 gap-3">
            {badges.map((b, i) => (
              <Card as="div" key={b.title} className={`p-4 animate-slide-up ${b.earned ? '' : 'bg-slate-50'}`} style={stagger(i)}>
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-colors ${b.earned ? toneSoft(b.tone) : 'bg-slate-200/70 text-slate-400'}`}>
                  <Icon name={b.earned ? b.icon : 'lock'} className="w-6 h-6" />
                </span>
                <p className={`font-extrabold mt-2.5 text-[15px] ${b.earned ? '' : 'text-slate-400'}`}>{b.title}</p>
                <p className="text-xs text-slate-500 mt-0.5 leading-snug">{b.desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle>History</SectionTitle>
          {state.attempts.length === 0 ? (
            <EmptyState icon="chart" title="Nothing here yet" text="Complete an activity and it will show up here." />
          ) : (
            <Card as="div" className="divide-y divide-slate-100 overflow-hidden">
              {state.attempts.slice(0, 15).map((a) => (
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
          )}
        </section>
      </Page>
    </div>
  )
}
