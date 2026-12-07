import { useEffect, useState } from 'react'
import { Button, Card, Icon, PageHeader, Pill } from '../components'
import { navigate } from '../router'
import { useApp } from '../store'
import type { Pathway } from '../types'

export function Profile() {
  const { state, setPathway, setName, reset, signOut } = useApp()
  const [name, setNameLocal] = useState(state.name)
  const [installPrompt, setInstallPrompt] = useState<any>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    const handler = (e: any) => {
      e.preventDefault()
      setInstallPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  function saveName() {
    setName(name.trim() || 'Learner')
    setSaved(true)
    window.setTimeout(() => setSaved(false), 1500)
  }

  async function install() {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
  }

  const pathways: { key: Pathway; label: string }[] = [
    { key: 'speaking', label: 'Speaking Focus' },
    { key: 'listening', label: 'Listening Focus' },
    { key: 'balanced', label: 'Balanced Practice' },
  ]

  return (
    <div>
      <PageHeader title="Profile" subtitle="Preferences, privacy, and demo data" />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <Card className="p-4">
          <label className="text-sm font-semibold text-slate-700">Display name</label>
          <div className="flex gap-2 mt-1">
            <input value={name} onChange={(e) => setNameLocal(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            <Button size="sm" onClick={saveName}>{saved ? 'Saved' : 'Save'}</Button>
          </div>
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold text-slate-700 mb-2">Learning pathway</p>
          <div className="space-y-2">
            {pathways.map((p) => (
              <button key={p.key} onClick={() => setPathway(p.key)} className={`w-full text-left rounded-xl border px-3 py-2 text-sm flex items-center gap-2 ${state.pathway === p.key ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
                <span className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${state.pathway === p.key ? 'border-indigo-600' : 'border-slate-300'}`}>
                  {state.pathway === p.key && <span className="w-2 h-2 rounded-full bg-indigo-600" />}
                </span>
                {p.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-2">All modules stay available regardless of pathway.</p>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center"><Icon name="cards" /></span>
          <div className="flex-1">
            <p className="font-semibold text-slate-800 text-sm">Saved vocabulary</p>
            <p className="text-xs text-slate-500">{state.savedVocab.length} words saved</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => navigate('/vocabulary')}>Open</Button>
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold text-slate-700 mb-1">Install app</p>
          <p className="text-xs text-slate-500 mb-2">Add Speak &amp; Listen to your home screen for an app-like experience.</p>
          {installPrompt ? (
            <Button size="sm" onClick={install}>Install</Button>
          ) : (
            <p className="text-xs text-slate-400">If your browser supports it, use the browser menu → “Add to Home screen”.</p>
          )}
        </Card>

        <Card className="p-4">
          <p className="text-sm font-semibold text-slate-700 mb-1">Privacy &amp; recordings</p>
          <p className="text-xs text-slate-500">
            In this prototype, progress and preferences are stored only on this device in your browser. Voice recordings are kept only for the current session and are never uploaded. Microphone permission is requested only when you tap Record.
          </p>
          <div className="mt-2"><Pill tone="amber"><Icon name="info" className="w-3 h-3" />Demo build — no cloud sync</Pill></div>
        </Card>

        <div className="space-y-2">
          <Button variant="secondary" className="w-full" onClick={signOut}>Switch role / sign out</Button>
          <Button
            variant="danger"
            className="w-full"
            onClick={() => {
              if (confirm('Reset all local progress, saved words, and assignments on this device?')) reset()
            }}
          >
            Reset demo data
          </Button>
        </div>
      </div>
    </div>
  )
}