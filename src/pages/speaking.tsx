import React, { useState } from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Banner, Button, Card, Icon, ListCard, NotFound, Page, PageHeader, Pill, Recorder, SectionTitle, Segmented, SpeakButton } from '../components'
import { completedIds } from '../catalog'
import { roleplays } from '../data'
import { haptic, stagger, wordCount } from '../lib'

export function SpeakingList() {
  const { state } = useApp()
  const done = completedIds(state)
  return (
    <div>
      <PageHeader title="Speaking" subtitle="Roleplays for real-life situations" back="/learn" />
      <Page className="space-y-3">
        {roleplays.map((r, i) => (
          <ListCard
            key={r.id}
            index={i}
            icon="mic"
            tone="rose"
            title={r.title}
            subtitle={r.scenario}
            done={done.has(r.id)}
            onClick={() => navigate(`/speaking/${r.id}`)}
            pills={<><Pill tone="rose">{r.level}</Pill><Pill>{r.minutes} min</Pill><Pill>Role: {r.learnerRole}</Pill></>}
          />
        ))}
      </Page>
    </div>
  )
}

const CHECKS = [
  'I completed every step of the goal',
  'I used polite expressions (Could I…? I’d like…)',
  'I spoke clearly, not too fast',
]

export function SpeakingDetail({ id }: { id: string }) {
  const { completeAttempt } = useApp()
  const r = roleplays.find((x) => x.id === id)
  const [mode, setMode] = useState<'guided' | 'free'>('guided')
  const [text, setText] = useState('')
  const [rec, setRec] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const [checks, setChecks] = useState<boolean[]>(CHECKS.map(() => false))
  if (!r) return <NotFound back="/speaking" />

  const ready = wordCount(text) >= 8 || !!rec

  function submit() {
    if (!r) return
    setSubmitted(true)
    haptic(15)
    completeAttempt({ module: 'speaking', activityId: r.id, title: r.title })
    window.setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120)
  }

  return (
    <div>
      <PageHeader title={r.title} subtitle={`${r.level} · ${r.minutes} min`} back="/speaking" />
      <Page className="space-y-5">
        <Card as="div" className="p-4 animate-slide-up">
          <div className="flex items-center gap-2"><Pill tone="rose">Your role: {r.learnerRole}</Pill></div>
          <p className="mt-2.5 text-[15px] leading-relaxed">{r.scenario}</p>
          <div className="mt-3 rounded-2xl bg-rose-50 p-3 text-sm text-rose-900 leading-relaxed"><span className="font-extrabold">Goal: </span>{r.goal}</div>
        </Card>

        <section className="animate-slide-up" style={stagger(1)}>
          <SectionTitle>Useful expressions</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {r.usefulExpressions.map((e) => (
              <span key={e} className="rounded-full bg-white border border-slate-200 shadow-soft px-3.5 py-2 text-sm font-semibold text-slate-700">{e}</span>
            ))}
          </div>
        </section>

        <div className="animate-slide-up" style={stagger(2)}>
          <Segmented options={[{ value: 'guided', label: 'Guided' }, { value: 'free', label: 'Free speaking' }]} value={mode} onChange={setMode} />
        </div>

        <section key={mode} className="animate-fade-up">
          {mode === 'guided' ? (
            <ol className="space-y-2.5">
              {r.guidedPrompts.map((p, i) => (
                <li key={i} className="flex gap-3 items-start rounded-2xl bg-white border border-slate-200/70 shadow-soft p-3.5 animate-slide-up" style={stagger(i)}>
                  <span className="w-7 h-7 shrink-0 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center">{i + 1}</span>
                  <span className="text-[15px] leading-snug pt-0.5">{p}</span>
                </li>
              ))}
            </ol>
          ) : (
            <Card as="div" className="p-4"><p className="text-[15px] leading-relaxed font-medium">{r.freePrompt}</p></Card>
          )}
        </section>

        <section className="space-y-3">
          <SectionTitle>Your response</SectionTitle>
          <Recorder onChange={setRec} />
          <textarea
            className="field min-h-[130px] resize-y"
            placeholder="Type what you would say (optional if you record)…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={submitted}
          />
          <p className="text-xs text-slate-400 px-1 tabular-nums">{wordCount(text)} words · record yourself or write at least 8 words</p>
        </section>

        {!submitted ? (
          <Button full size="lg" disabled={!ready} onClick={submit}>Finish &amp; see feedback</Button>
        ) : (
          <div id="result" className="space-y-4 scroll-mt-20">
            <Banner icon="check" title="Great job practising!">Now compare your answer with the sample and do the self-check.</Banner>
            <Card as="div" className="p-4 animate-slide-up">
              <SectionTitle>Self-check</SectionTitle>
              <div className="space-y-2">
                {CHECKS.map((c, i) => (
                  <button
                    key={c}
                    onClick={() => { haptic(6); setChecks((s) => s.map((v, j) => (j === i ? !v : v))) }}
                    className="w-full flex items-center gap-3 text-left rounded-2xl p-2.5 -mx-1 active:bg-slate-50 transition-colors"
                  >
                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border-2 transition-all duration-300 ease-spring ${checks[i] ? 'bg-emerald-500 border-emerald-500 text-white scale-110' : 'border-slate-300 scale-100'}`}>
                      {checks[i] && <Icon name="check" className="w-3.5 h-3.5" />}
                    </span>
                    <span className={`text-[15px] transition-colors ${checks[i] ? 'text-slate-900' : 'text-slate-600'}`}>{c}</span>
                  </button>
                ))}
              </div>
            </Card>
            <Card as="div" className="p-4 animate-slide-up" style={stagger(1)}>
              <SectionTitle>Sample response</SectionTitle>
              <p className="text-[15px] leading-relaxed text-slate-700">{r.sampleResponse}</p>
              <div className="mt-3"><SpeakButton text={r.sampleResponse} label="Listen to sample" /></div>
            </Card>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => { setSubmitted(false); setText(''); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Practise again</Button>
              <Button onClick={() => navigate('/speaking')}>More roleplays</Button>
            </div>
          </div>
        )}
      </Page>
    </div>
  )
}
