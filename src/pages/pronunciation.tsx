import { useState } from 'react'
import { Button, Card, Icon, NotFound, PageHeader, Pill, Recorder, SpeakButton, toneBg } from '../components'
import { pronunciationSets } from '../data'
import { navigate } from '../router'
import { useApp } from '../store'

export function PronunciationList() {
  const { state } = useApp()
  const done = new Set(state.attempts.map((a) => a.activityId))
  return (
    <div>
      <PageHeader title="Pronunciation Corner" subtitle="Listen, repeat, and record" back={() => navigate('/learn')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-3">
        {pronunciationSets.map((s) => (
          <Card key={s.id} onClick={() => navigate(`/pronunciation/${s.id}`)} className="p-4">
            <div className="flex items-start gap-3">
              <span className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${toneBg('violet')}`}><Icon name="wave" /></span>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-slate-900">{s.title}</p>
                <p className="text-xs text-slate-500">{s.description}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  <Pill tone="indigo">{s.type}</Pill>
                  {done.has(s.id) && <Pill tone="emerald"><Icon name="check" className="w-3 h-3" />Completed</Pill>}
                </div>
              </div>
              <Icon name="right" className="text-slate-400 mt-2" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export function PronunciationDetail({ id }: { id: string }) {
  const { completeAttempt, state } = useApp()
  const set = pronunciationSets.find((x) => x.id === id)
  const [recording, setRecording] = useState('')
  const [submitted, setSubmitted] = useState(false)

  if (!set) return <NotFound onBack={() => navigate('/pronunciation')} />

  const done = state.attempts.some((a) => a.activityId === set.id)

  function submit() {
    setSubmitted(true)
    completeAttempt({ module: 'pronunciation', activityId: set!.id, title: set!.title })
  }

  return (
    <div>
      <PageHeader title={set.title} subtitle={set.type} back={() => navigate('/pronunciation')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Card className="p-4">
          <p className="text-sm text-slate-600">{set.description}</p>
          {done && <div className="mt-2"><Pill tone="emerald">Already completed</Pill></div>}
        </Card>

        <div className="space-y-2">
          {set.items.map((item, i) => (
            <Card key={i} className="p-3 flex items-center gap-3">
              <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center">{i + 1}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-slate-800">{item.text}</p>
                {item.hint && <p className="text-xs text-slate-500">{item.hint}</p>}
              </div>
              <SpeakButton text={item.text.replace(/\s*\/.*$/, '')} label="" />
            </Card>
          ))}
        </div>

        <Card className="p-4">
          <h3 className="text-sm font-bold text-slate-800 mb-2">Practise by recording</h3>
          <p className="text-xs text-slate-500 mb-2">Read each line aloud, then listen back and compare with the model audio.</p>
          <Recorder onChange={setRecording} />
        </Card>

        {!submitted ? (
          <Button className="w-full" disabled={!recording} onClick={submit}>Finish practice</Button>
        ) : (
          <Card className="p-4 bg-emerald-50 border-emerald-200">
            <p className="font-bold text-emerald-800">Practice completed!</p>
            <p className="text-sm text-emerald-700 mt-1">Recording is only stored in this session — nothing is uploaded. Keep comparing your audio with the model.</p>
          </Card>
        )}
      </div>
    </div>
  )
}