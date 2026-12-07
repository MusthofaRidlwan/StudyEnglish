import React, { useEffect, useRef } from 'react'
import { useApp } from './store'
import { useRoute } from './router'
import { BottomNav, NotFound } from './components'
import { ToastProvider } from './ui-polish'
import { Onboarding, Welcome } from './pages/auth'
import { Home, Learn } from './pages/home'
import { ListeningDetail, ListeningList } from './pages/listening'
import { SpeakingDetail, SpeakingList } from './pages/speaking'
import { Vocabulary } from './pages/vocabulary'
import { PronunciationDetail, PronunciationList } from './pages/pronunciation'
import { ChallengeDetail, ChallengeList } from './pages/challenges'
import { Progress } from './pages/progress'
import { Profile } from './pages/profile'
import { TeacherApp } from './pages/teacher'

function StudentApp({ route }: { route: string }) {
  const parts = route.split('/').filter(Boolean)
  const section = parts[0] || 'home'
  const id = parts[1]
  const depth = parts.length || 1

  // Direction-aware page transition: deeper → slide in from right, shallower → from left, tab switch → fade up.
  const prevDepth = useRef<number | null>(null)
  const prevSection = useRef<string>(section)
  const anim =
    prevDepth.current === null ? 'animate-fade-in'
    : depth > prevDepth.current ? 'animate-slide-in-right'
    : depth < prevDepth.current ? 'animate-slide-in-left'
    : prevSection.current !== section ? 'animate-fade-up'
    : 'animate-fade-up'
  useEffect(() => {
    prevDepth.current = depth
    prevSection.current = section
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
  }, [route, depth, section])

  const navKey =
    ['home', 'challenges', 'progress', 'profile'].includes(section) ? section
    : ['learn', 'listening', 'speaking', 'vocabulary', 'pronunciation'].includes(section) ? 'learn'
    : 'home'

  let page: React.ReactNode
  switch (section) {
    case 'home': page = <Home />; break
    case 'learn': page = <Learn />; break
    case 'listening': page = id ? <ListeningDetail id={id} /> : <ListeningList />; break
    case 'speaking': page = id ? <SpeakingDetail id={id} /> : <SpeakingList />; break
    case 'vocabulary': page = <Vocabulary />; break
    case 'pronunciation': page = id ? <PronunciationDetail id={id} /> : <PronunciationList />; break
    case 'challenges': page = id ? <ChallengeDetail id={id} /> : <ChallengeList />; break
    case 'progress': page = <Progress />; break
    case 'profile': page = <Profile />; break
    default: page = <NotFound back="/home" />
  }

  return (
    <div className="min-h-[100dvh] pb-[calc(5.25rem+env(safe-area-inset-bottom,0px))]">
      <div key={route} className={anim}>{page}</div>
      <BottomNav active={navKey} />
    </div>
  )
}

function AppContent() {
  const { state } = useApp()
  const route = useRoute()
  if (!state.role) return <Welcome />
  if (state.role === 'teacher') return <TeacherApp route={route} />
  if (!state.onboarded) return <Onboarding />
  return <StudentApp route={route} />
}

export default function App() {
  return (
    <ToastProvider>
      <AppContent />
    </ToastProvider>
  )
}
