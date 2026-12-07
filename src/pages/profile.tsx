import React, { useState } from 'react'
import { useApp } from '../store'
import { Button, Card, ConfirmSheet, Icon, Page, PageHeader, SectionTitle, Segmented } from '../components'
import type { Pathway } from '../types'
import { stagger } from '../lib'

export function Profile() {
  const { state, setName, setPathway, signOut, reset } = useApp()
  const [name, setLocalName] = useState(state.name)
  const [confirm, setConfirm] = useState(false)
  const dirty = name.trim() !== state.name && name.trim().length > 0

  return (
    <div>
      <PageHeader title="Profile" subtitle="Your settings" />
      <Page className="space-y-6">
        <Card as="div" className="p-5 flex items-center gap-4 animate-slide-up">
          <span className="w-16 h-16 rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-2xl font-extrabold flex items-center justify-center shadow-glow">
            {(state.name || 'S').charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="text-xl font-extrabold truncate">{state.name || 'Student'}</p>
            <p className="text-sm text-slate-500">{state.points} points · Grade 9</p>
          </div>
        </Card>

        <section className="animate-slide-up" style={stagger(1)}>
          <SectionTitle>Display name</SectionTitle>
          <div className="flex gap-2">
            <input className="field flex-1 min-w-0" value={name} onChange={(e) => setLocalName(e.target.value)} maxLength={24} autoComplete="given-name" />
            <Button disabled={!dirty} onClick={() => setName(name.trim())}>Save</Button>
          </div>
        </section>

        <section className="animate-slide-up" style={stagger(2)}>
          <SectionTitle>Learning path</SectionTitle>
          <Segmented<Pathway>
            options={[{ value: 'speaking', label: 'Speaking' }, { value: 'listening', label: 'Listening' }, { value: 'balanced', label: 'Balanced' }]}
            value={state.pathway}
            onChange={setPathway}
          />
          <p className="text-xs text-slate-500 mt-2 px-1">Changes which activity we suggest next on your Home screen.</p>
        </section>

        <section className="animate-slide-up" style={stagger(3)}>
          <SectionTitle>Install on your phone</SectionTitle>
          <Card as="div" className="p-4 flex gap-3 text-sm text-slate-600 leading-relaxed">
            <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0"><Icon name="sparkles" /></span>
            <p>Open this page in Chrome or Safari, then choose <b>Add to Home Screen</b> to use it like an app — it also works offline.</p>
          </Card>
        </section>

        <section className="space-y-3 animate-slide-up" style={stagger(4)}>
          <SectionTitle>Account</SectionTitle>
          <Button full variant="secondary" onClick={signOut}>Switch role / sign out</Button>
          <p className="text-xs text-slate-400 px-1 -mt-1">Your progress is kept on this device when you sign out.</p>
          <Button full variant="ghost" className="text-rose-600 active:bg-rose-50" onClick={() => setConfirm(true)}>
            <Icon name="trash" className="w-4 h-4" />Reset all progress
          </Button>
        </section>
      </Page>
      {confirm && (
        <ConfirmSheet
          title="Reset all progress?"
          text="This deletes your points, streak, saved words and history from this device. This cannot be undone."
          confirmLabel="Yes, reset"
          onConfirm={reset}
          onClose={() => setConfirm(false)}
        />
      )}
    </div>
  )
}
