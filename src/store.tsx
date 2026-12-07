import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import type { AppState, Assignment, Attempt, Pathway, Role } from './types'
import { emitToast, haptic, pointsFor, todayStr, uid, yesterdayStr } from './lib'
import { navigate } from './router'

const KEY = 'speak-listen-v1'

const initial: AppState = {
  role: null,
  name: '',
  pathway: 'balanced',
  onboarded: false,
  savedVocab: [],
  attempts: [],
  points: 0,
  streak: 0,
  lastActive: null,
  assignments: [],
}

type Action =
  | { type: 'set-role'; role: Role | null }
  | { type: 'onboard'; name: string; pathway: Pathway }
  | { type: 'set-pathway'; pathway: Pathway }
  | { type: 'set-name'; name: string }
  | { type: 'toggle-vocab'; id: string }
  | { type: 'add-attempt'; attempt: Attempt }
  | { type: 'add-assignment'; assignment: Assignment }
  | { type: 'remove-assignment'; id: string }
  | { type: 'reset' }

function load(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...initial, ...JSON.parse(raw) }
  } catch {
    /* ignore */
  }
  return initial
}

// Pure reducer: no side effects (toasts etc. are fired from the actions below).
function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-role':
      return { ...state, role: action.role }
    case 'onboard':
      return { ...state, name: action.name, pathway: action.pathway, onboarded: true }
    case 'set-pathway':
      return { ...state, pathway: action.pathway }
    case 'set-name':
      return { ...state, name: action.name }
    case 'toggle-vocab': {
      const has = state.savedVocab.includes(action.id)
      return { ...state, savedVocab: has ? state.savedVocab.filter((i) => i !== action.id) : [...state.savedVocab, action.id] }
    }
    case 'add-attempt': {
      const first = !state.attempts.some((a) => a.activityId === action.attempt.activityId)
      const today = todayStr()
      let streak = state.streak
      if (state.lastActive !== today) streak = state.lastActive === yesterdayStr() ? state.streak + 1 : 1
      return {
        ...state,
        attempts: [action.attempt, ...state.attempts],
        points: state.points + (first ? pointsFor(action.attempt.module) : 0),
        streak,
        lastActive: today,
      }
    }
    case 'add-assignment':
      return { ...state, assignments: [action.assignment, ...state.assignments] }
    case 'remove-assignment':
      return { ...state, assignments: state.assignments.filter((a) => a.id !== action.id) }
    case 'reset':
      return initial
    default:
      return state
  }
}

interface Ctx {
  state: AppState
  setRole: (role: Role) => void
  signOut: () => void
  onboard: (name: string, pathway: Pathway) => void
  setPathway: (p: Pathway) => void
  setName: (n: string) => void
  toggleVocab: (id: string) => void
  completeAttempt: (a: Omit<Attempt, 'id' | 'completedAt'>) => void
  addAssignment: (a: Omit<Assignment, 'id' | 'createdAt'>) => void
  removeAssignment: (id: string) => void
  reset: () => void
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial, load)
  const ref = useRef(state)
  ref.current = state

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const actions = useMemo(
    () => ({
      setRole: (role: Role) => {
        dispatch({ type: 'set-role', role })
        navigate(role === 'teacher' ? '/teacher/overview' : '/home')
      },
      // Signing out only leaves the current role — progress & assignments are kept.
      signOut: () => {
        dispatch({ type: 'set-role', role: null })
        navigate('/home')
      },
      onboard: (name: string, pathway: Pathway) => dispatch({ type: 'onboard', name, pathway }),
      setPathway: (pathway: Pathway) => dispatch({ type: 'set-pathway', pathway }),
      setName: (name: string) => dispatch({ type: 'set-name', name }),
      toggleVocab: (id: string) => {
        const has = ref.current.savedVocab.includes(id)
        dispatch({ type: 'toggle-vocab', id })
        haptic(8)
        emitToast({
          type: has ? 'info' : 'success',
          title: has ? 'Word removed' : 'Word saved',
          message: has ? 'Removed from your vocabulary bank' : 'Added to your vocabulary bank',
        })
      },
      completeAttempt: (a: Omit<Attempt, 'id' | 'completedAt'>) => {
        const first = !ref.current.attempts.some((x) => x.activityId === a.activityId)
        dispatch({ type: 'add-attempt', attempt: { ...a, id: uid(), completedAt: Date.now() } })
        if (first) {
          haptic(20)
          emitToast({ type: 'reward', title: 'Activity complete!', message: `+${pointsFor(a.module)} points · ${a.title}` })
        } else {
          emitToast({ type: 'info', title: 'Nice practice!', message: 'Points are given the first time only' })
        }
      },
      addAssignment: (a: Omit<Assignment, 'id' | 'createdAt'>) => {
        dispatch({ type: 'add-assignment', assignment: { ...a, id: uid(), createdAt: Date.now() } })
        emitToast({ type: 'success', title: 'Assignment created', message: a.title })
      },
      removeAssignment: (id: string) => dispatch({ type: 'remove-assignment', id }),
      reset: () => {
        dispatch({ type: 'reset' })
        navigate('/home')
      },
    }),
    []
  )

  const value = useMemo<Ctx>(() => ({ state, ...actions }), [state, actions])
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
