import React, { useState } from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Banner, Button, Card, Icon, ListCard, NotFound, Option, Page, PageHeader, Pill, SectionTitle, SpeechPlayer, SpeakButton } from '../components'
import { catalog, completedIds } from '../catalog'
import { listeningActivities, vocabEntries } from '../data'
import { haptic, stagger } from '../lib'

export function ListeningList() {
  const { state } = useApp()
  const done = completedIds(state)
  return (
    <div>
      <PageHeader title="Listening" subtitle="Listen, then answer the questions" back="/learn" />
      <Page className="space-y-3">
        {listeningActivities.map((a, i) => (
          <ListCard
            key={a.id}
            index={i}
            icon="headphones"
            tone="sky"
            title={a.title}
            subtitle={a.objective}
            done={done.has(a.id)}
            onClick={() => navigate(`/listening/${a.id}`)}
            pills={<><Pill tone="sky">{a.level}</Pill><Pill>{a.minutes} min</Pill><Pill>{a.accent}</Pill></>}
          />
        ))}
      </Page>
    </div>
  )
}

export function ListeningDetail({ id }: { id: string }) {
  const { completeAttempt } = useApp()
  const act = listeningActivities.find((a) => a.id === id)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [heard, setHeard] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)
  if (!act) return <NotFound back="/listening" />

  const answered = Object.keys(answers).length
  const score = act.questions.filter((q) => answers[q.id] === q.answer).length
  const keyWords = vocabEntries.filter((v) => act.vocabIds.includes(v.id))

  function submit() {
    if (!act) return
    setSubmitted(true)
    haptic(15)
    completeAttempt({ module: 'listening', activityId: act.id, title: act.title, score, total: act.questions.length })
    window.setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120)
  }
  function retry() {
    setAnswers({})
    setSubmitted(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div>
      <PageHeader title={act.title} subtitle={`${act.level} · ${act.minutes} min · ${act.accent}`} back="/listening" />
      <Page className="space-y-5">
        <Card as="div" className="p-4 flex gap-3 animate-slide-up">
          <span className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0"><Icon name="info" /></span>
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-slate-400">Goal</p>
            <p className="text-[15px] font-medium leading-snug mt-0.5">{act.objective}</p>
          </div>
        </Card>

        <div className="animate-slide-up" style={stagger(1)}>
          <SpeechPlayer segments={act.segments.map((s) => s.text)} onPlayed={() => setHeard(true)} />
        </div>

        {keyWords.length > 0 && (
          <section className="animate-slide-up" style={stagger(2)}>
            <SectionTitle>Key words</SectionTitle>
            <div className="flex flex-wrap gap-2">
              {keyWords.map((v) => (
                <span key={v.id} className="rounded-full bg-emerald-50 text-emerald-800 text-sm font-semibold px-3 py-1.5">{v.term}</span>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <SectionTitle action={<span className="text-xs font-bold text-slate-400 tabular-nums">{answered}/{act.questions.length}</span>}>Questions</SectionTitle>
          {act.questions.map((q, qi) => (
            <Card as="div" key={q.id} className="p-4 animate-slide-up" style={stagger(qi + 3)}>
              <p className="font-bold leading-snug"><span className="text-indigo-600 mr-1.5">{qi + 1}.</span>{q.prompt}</p>
              <div className="mt-3 space-y-2">
                {q.options.map((o, oi) => {
                  const picked = answers[q.id] === oi
                  const state = !submitted ? 'idle' : oi === q.answer ? 'correct' : picked ? 'wrong' : 'idle'
                  return (
                    <Option
                      key={oi}
                      letter={'ABCD'[oi]}
                      label={o}
                      selected={!submitted && picked}
                      state={state}
                      disabled={submitted}
                      onClick={() => { haptic(6); setAnswers((a) => ({ ...a, [q.id]: oi })) }}
                    />
                  )
                })}
              </div>
              {submitted && (
                <p className="mt-3 text-sm text-slate-600 bg-slate-50 rounded-2xl p-3 leading-relaxed animate-fade-up"><span className="font-bold text-slate-800">Why: </span>{q.explanation}</p>
              )}
            </Card>
          ))}
        </section>

        {!submitted ? (
          <Button full size="lg" disabled={answered < act.questions.length} onClick={submit}>
            {answered < act.questions.length ? `Answer all questions (${answered}/${act.questions.length})` : 'Check my answers'}
          </Button>
        ) : (
          <div id="result" className="space-y-3">
            <Banner tone={score === act.questions.length ? 'emerald' : 'amber'} icon={score === act.questions.length ? 'trophy' : 'star'} title={`You scored ${score}/${act.questions.length}`}>
              {score === act.questions.length ? 'Perfect! Brilliant listening.' : 'Good effort — read the explanations and try again.'}
            </Banner>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={retry}><Icon name="replay" className="w-4 h-4" />Try again</Button>
              <Button onClick={() => navigate('/listening')}>Next activity</Button>
            </div>
          </div>
        )}

        <section>
          {heard || submitted ? (
            <>
              <Button full variant="secondary" onClick={() => setShowTranscript((s) => !s)}>
                <Icon name="eye" className="w-[18px] h-[18px]" />{showTranscript ? 'Hide transcript' : 'Show transcript'}
              </Button>
              {showTranscript && (
                <Card as="div" className="mt-3 p-4 space-y-3 animate-scale-in">
                  {act.segments.map((s, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="w-16 shrink-0 text-xs font-extrabold text-indigo-600 pt-0.5">{s.speaker}</span>
                      <p className="flex-1 text-[15px] leading-relaxed">{s.text}</p>
                    </div>
                  ))}
                </Card>
              )}
            </>
          ) : (
            <Card as="div" className="p-3.5 flex items-center gap-3 text-sm text-slate-500">
              <Icon name="lock" className="w-[18px] h-[18px]" />Play the audio once to unlock the transcript.
            </Card>
          )}
        </section>
      </Page>
    </div>
  )
}
