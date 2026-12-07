import React, { useState } from 'react'
import { useApp } from '../store'
import { Button, Icon, type IconName } from '../components'
import type { Pathway } from '../types'
import { stagger } from '../lib'

export function Welcome() {
  const { state, setRole } = useApp()
  const returning = state.onboarded && state.name
  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-700 text-white pt-safe pb-safe">
      <div aria-hidden className="absolute -top-24 -right-20 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
      <div aria-hidden className="absolute bottom-10 -left-24 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl" />
      <div className="relative max-w-md mx-auto min-h-[100dvh] px-6 flex flex-col justify-center py-10">
        <div className="animate-float w-20 h-20 rounded-[28px] bg-white/15 backdrop-blur ring-1 ring-white/30 flex items-center justify-center shadow-2xl mb-7">
          <Icon name="speak" className="w-10 h-10" />
        </div>
        <h1 className="text-[34px] leading-[1.1] font-extrabold tracking-tight animate-slide-up" style={stagger(1)}>Speak &amp; Listen</h1>
        <p className="mt-3 text-indigo-100 text-[17px] leading-relaxed animate-slide-up" style={stagger(2)}>
          {returning ? `Welcome back, ${state.name}! Pick up where you left off.` : 'Practise English listening and speaking in short, fun missions made for Grade 9.'}
        </p>

        <div className="mt-9 space-y-3">
          <button
            onClick={() => setRole('student')}
            className="w-full text-left rounded-3xl bg-white text-slate-900 p-4 flex items-center gap-4 shadow-2xl transition-all duration-200 ease-spring active:scale-[.97] animate-slide-up"
            style={stagger(3)}
          >
            <span className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center"><Icon name="learn" className="w-6 h-6" /></span>
            <span className="flex-1">
              <span className="block font-extrabold">I’m a student</span>
              <span className="block text-sm text-slate-500">Practise and earn points</span>
            </span>
            <Icon name="right" className="w-5 h-5 text-slate-300" />
          </button>
          <button
            onClick={() => setRole('teacher')}
            className="w-full text-left rounded-3xl bg-white/10 ring-1 ring-white/25 backdrop-blur p-4 flex items-center gap-4 transition-all duration-200 ease-spring active:scale-[.97] animate-slide-up"
            style={stagger(4)}
          >
            <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center"><Icon name="user" className="w-6 h-6" /></span>
            <span className="flex-1">
              <span className="block font-extrabold">I’m a teacher</span>
              <span className="block text-sm text-indigo-100">View progress and assign activities</span>
            </span>
            <Icon name="right" className="w-5 h-5 text-white/60" />
          </button>
        </div>
        <p className="mt-6 text-center text-xs text-indigo-200 animate-fade-in" style={stagger(6)}>Your progress is saved on this device.</p>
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
    { key: 'listening', title: 'Listening Focus', desc: 'More audio missions and comprehension.', icon: 'headphones' },
    { key: 'balanced', title: 'Balanced Practice', desc: 'An even mix of listening and speaking.', icon: 'sparkles' },
  ]
  return (
    <div className="min-h-[100dvh] bg-slate-50 pt-safe pb-safe">
      <div className="max-w-md mx-auto px-5 py-8">
        <div className="animate-slide-up">
          <p className="text-xs font-extrabold tracking-[.12em] uppercase text-indigo-600">Let’s get started</p>
          <h1 className="text-3xl font-extrabold mt-1 tracking-tight">What should we call you?</h1>
        </div>
        <input
          className="field mt-5 animate-slide-up"
          style={stagger(1)}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your first name"
          autoComplete="given-name"
          maxLength={24}
        />
        <h2 className="mt-8 font-extrabold text-lg animate-slide-up" style={stagger(2)}>Choose your learning path</h2>
        <div className="mt-3 space-y-3">
          {options.map((o, i) => {
            const on = pathway === o.key
            return (
              <button
                key={o.key}
                onClick={() => setPathway(o.key)}
                aria-pressed={on}
                className={`w-full text-left rounded-3xl border-2 p-4 flex items-center gap-4 transition-all duration-300 ease-spring active:scale-[.98] animate-slide-up ${on ? 'border-indigo-500 bg-indigo-50 shadow-glow' : 'border-slate-200 bg-white shadow-soft'}`}
                style={stagger(i + 3)}
              >
                <span className={`w-12 h-12 shrink-0 rounded-2xl flex items-center justify-center transition-colors duration-300 ${on ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <Icon name={o.icon} className="w-6 h-6" />
                </span>
                <span className="flex-1">
                  <span className="block font-extrabold">{o.title}</span>
                  <span className="block text-sm text-slate-500 leading-snug">{o.desc}</span>
                </span>
                <span className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-300 ease-spring ${on ? 'bg-indigo-600 text-white scale-100' : 'bg-transparent border-2 border-slate-200 scale-90'}`}>
                  {on && <Icon name="check" className="w-3.5 h-3.5" />}
                </span>
              </button>
            )
          })}
        </div>
        <Button full size="lg" className="mt-7 animate-slide-up" style={stagger(7)} onClick={() => onboard(name.trim() || 'Student', pathway)}>
          Start learning <Icon name="right" className="w-5 h-5" />
        </Button>
      </div>
    </div>
  )
}
