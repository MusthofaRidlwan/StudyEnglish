import { BottomNav } from './components'
import { useApp } from './store'
import { useRoute } from './router'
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

export default function App() {
  const { state } = useApp()
  const route = useRoute()

  if (!state.role) return <Welcome />
  if (state.role === 'teacher') return <TeacherApp route={route} />
  if (!state.onboarded) return <Onboarding />
  return <StudentApp route={route} />
}

function StudentApp({ route }: { route: string }) {
  const parts = route.split('/').filter(Boolean)
  const section = parts[0] || 'home'
  const id = parts[1]
  let page: React.ReactNode

  switch (section) {
    case 'learn': page = <Learn />; break
    case 'listening': page = id ? <ListeningDetail id={id} /> : <ListeningList />; break
    case 'speaking': page = id ? <SpeakingDetail id={id} /> : <SpeakingList />; break
    case 'vocabulary': page = <Vocabulary />; break
    case 'pronunciation': page = id ? <PronunciationDetail id={id} /> : <PronunciationList />; break
    case 'challenges': page = id ? <ChallengeDetail id={id} /> : <ChallengeList />; break
    case 'progress': page = <Progress />; break
    case 'profile': page = <Profile />; break
    case 'home':
    default:
      page = <Home />
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="pb-24">{page}</main>
      <BottomNav current={section} />
    </div>
  )
}