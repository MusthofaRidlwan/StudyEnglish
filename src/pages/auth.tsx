import { useState } from 'react'
import { Button, Icon, type IconName } from '../components'
import { useApp } from '../store'
import type { Pathway } from '../types'

export function Welcome() {
  const { setRole } = useApp()
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-600 to-indigo-800 text-white flex flex-col">
      <div className="flex-1 max-w-md mx-auto w-full px-6 pt-16 pb-8 flex flex-col">
        <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center mb-6">
          <Icon name="headphones" className="w-8 h-8" />
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight">Speak &amp; Listen</h1>
        <p className="mt-2 text-indigo-100">Listen. Understand. Practise. Speak. Improve.</p>
        <p className="mt-1 text-sm text-indigo-200">English practice for Grade 9 · B1–B2</p>

        <div className="mt-8 space-y-3">
          <button onClick={() => setRole('student')} className="w-full bg-white text-indigo-700 rounded-2xl p-4 flex items-center gap-3 text-left shadow-lg">
            <span className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center"><Icon name="user" /></span>
            <span className="flex-1">
              <span className="block font-bold">I'm a student</span>
              <span className="block text-xs text-slate-500">Practise listening &amp; speaking</span>
            </span>
            <Icon name="right" />
          </button>
          <button onClick={() => setRole('teacher')} className="w-full bg-white/10 border border-white/20 text-white rounded-2xl p-4 flex items-center gap-3 text-left">
            <span className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center"><Icon name="learn" /></span>
            <span className="flex-1">
              <span className="block font-bold">I'm a teacher</span>
              <span className="block text-xs text-indigo-200">Demo dashboard &amp; assignments</span>
            </span>
            <Icon name="right" />
          </button>
        </div>

        <p className="mt-auto text-xs text-indigo-200 pt-8">Demo build. Progress is stored on this device only.</p>
      </div>
    </div>
  )
}

export function Onboarding() {
  const { onboard } = useApp()
  const [name, setName] = useState('')
  const [pathway, setPathway] = useState<Pathway>('balanced')

  const options: { key: Pathway; title: string; desc: string; icon: IconName }[] = [
    { key: 'speaking', title: 'Speaking Focus', desc: 'More roleplays, speaking missions and pronunciation.', icon: 'mic' },
    { key: 'listening', title: 'Listening Focus', desc: 'More audio missions, comprehension and vocabulary from audio.', icon: 'headphones' },
    { key: 'balanced', title: 'Balanced Practice', desc: 'An even mix of listening and speaking.', icon: 'sparkles' },
  ]

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-md mx-auto px-5 py-10">
        <div className="w-12 h-12 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
          <Icon name="sparkles" className="w-6 h-6" />
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Welcome! Let's set up your practice.</h1>
        <p className="text-sm text-slate-500 mt-1">You can change this later in Profile. Every module stays open to everyone.</p>

        <label className="block mt-6 text-sm font-semibold text-slate-700">Your name</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Rina"
          className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <p className="mt-6 text-sm font-semibold text-slate-700">Choose your practice focus</p>
        <div className="mt-2 space-y-2">
          {options.map((o) => (
            <button
              key={o.key}
              onClick={() => setPathway(o.key)}
              className={`w-full text-left rounded-2xl border p-4 flex gap-3 ${pathway === o.key ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500' : 'border-slate-200 bg-white'}`}
            >
              <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${pathway === o.key ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                <Icon name={o.icon} />
              </span>
              <span className="flex-1">
                <span className="block font-bold text-slate-900">{o.title}</span>
                <span className="block text-xs text-slate-500">{o.desc}</span>
              </span>
              {pathway === o.key && <Icon name="check" className="w-5 h-5 text-indigo-600" />}
            </button>
          ))}
        </div>

        <Button size="lg" className="w-full mt-6" onClick={() => onboard(name.trim() || 'Learner', pathway)}>
          Start learning
        </Button>
        <p className="text-xs text-slate-400 mt-3 text-center">This is a preference, not a restriction.</p>
      </div>
    </div>
  )
}