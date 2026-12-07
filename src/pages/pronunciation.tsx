import React, { useState } from 'react'
import { useApp } from '../store'
import { navigate } from '../router'
import { Banner, Button, Card, Icon, ListCard, NotFound, Page, PageHeader, Pill, ProgressBar, Recorder, SpeakButton } from '../components'
import { completedIds } from '../catalog'
import { pronunciationSets } from '../data'
import { haptic } from '../lib'

export function PronunciationList() {
  const { state } = useApp()
  const done = completedIds(state)
  return (
    <div>
      <PageHeader title="Pronunciation" subtitle="Listen, repeat and compare" back="/learn" />
      <Page className="space-y-3">
        {pronunciationSets.map((p, i) => (
          <ListCard
            key={p.id}
            index={i}
            icon="wave"
            tone="violet"
            title={p.title}
            subtitle={p.description}
            done={done.has(p.id)}
            onClick={() => navigate(`/pronunciation/${p.id}`)}
            pills={<><Pill tone="violet">{p.type}</Pill><Pill>{p.items.length} items</Pill></>}
          />
        ))}
      </Page>
    </div>
  )
}

export function PronunciationDetail({ id }: { id: string }) {
  const { completeAttempt } = useApp()
  const set = pronunciationSets.find((p) => p.id === id)
  const [i, setI] = useState(0)
  const [rec, setRec] = useState<string | null>(null)
  const [practised, setPractised] = useState(false)
  const [done, setDone] = useState(false)
  if (!set) return <NotFound back="/pronunciation" />

  const item = set.items[i]
  const last = i === set.items.length - 1
  // Recording is optional (no mic / permission denied must never block progress).
  const canContinue = !!rec || practised

  function next() {
    if (!set) return
    haptic(10)
    if (last) {
      setDone(true)
      completeAttempt({ module: 'pronunciation', activityId: set.id, title: set.title })
    } else {
      setI(i + 1); setRec(null); setPractised(false)
    }
  }

  return (
    <div>
      <PageHeader title={set.title} subtitle={set.type} back="/pronunciation" />
      <Page className="space-y-5">
        {done ? (
          <div className="space-y-4 pt-4">
            <Banner tone="violet" icon="trophy" title="Practice complete!">You practised all {set.items.length} items. Come back tomorrow for even clearer speech.</Banner>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="secondary" onClick={() => { setDone(false); setI(0); setRec(null); setPractised(false) }}>Repeat</Button>
              <Button onClick={() => navigate('/pronunciation')}>More sets</Button>
            </div>
          </div>
        ) : (
          <div key={i} className="space-y-5 animate-fade-up">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-slate-400 tabular-nums">Item {i + 1} of {set.items.length}</span>
                <Pill tone="violet">{set.type}</Pill>
              </div>
              <ProgressBar value={((i + 1) / set.items.length) * 100} tone="violet" />
            </div>

            <Card as="div" className="p-6 text-center">
              <p className="text-[28px] leading-snug font-extrabold tracking-tight break-words">{item.text}</p>
              {item.hint && <p className="mt-3 inline-block rounded-full bg-violet-50 text-violet-700 text-sm font-semibold px-3.5 py-1.5">{item.hint}</p>}
              <div className="mt-5 flex justify-center"><SpeakButton text={item.text} label="Listen to the model" variant="soft" /></div>
            </Card>

            <div>
              <p className="text-[11px] font-extrabold tracking-[.12em] uppercase text-slate-400 px-1 mb-2.5">Now you</p>
              <Recorder onChange={setRec} />
              {!rec && (
                <button
                  onClick={() => { setPractised((p) => !p); haptic(6) }}
                  className="mt-3 w-full flex items-center gap-3 rounded-2xl p-2.5 text-left active:bg-slate-100 transition-colors"
                >
                  <span className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all duration-300 ease-spring ${practised ? 'bg-emerald-500 border-emerald-500 text-white scale-110' : 'border-slate-300'}`}>
                    {practised && <Icon name="check" className="w-3.5 h-3.5" />}
                  </span>
                  <span className="text-sm text-slate-600">I practised out loud (no recording)</span>
                </button>
              )}
            </div>

            <Button full size="lg" disabled={!canContinue} onClick={next}>{last ? 'Finish practice' : 'Next item'}<Icon name="right" className="w-5 h-5" /></Button>
          </div>
        )}
      </Page>
    </div>
  )
}
