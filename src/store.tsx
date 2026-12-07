import React, { createContext, useContext, useEffect, useReducer } from 'react'
import type { AppState, Assignment, Attempt, Pathway, Role } from './types'
import { pointsFor, todayStr, uid } from './lib'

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
  | { type: 'set-role'; role: Role }
  | { type: 'sign-out' }
  | { type: 'onboard'; name: string; pathway: Pathway }
  | { type: 'set-pathway'; pathway: Pathway }
  | { type: 'set-name'; name: string }
  | { type: 'toggle-vocab'; id: string }
  | { type: 'add-attempt'; attempt: Attempt }
  | { type: 'add-assignment'; assignment: Assignment }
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

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'set-role':
      return { ...state, role: action.role }
    case 'sign-out':
      return initial
    case 'onboard':
      return { ...state, name: action.name, pathway: action.pathway, onboarded: true }
    case 'set-pathway':
      return { ...state, pathway: action.pathway }
    case 'set-name':
      return { ...state, name: action.name }
    case 'toggle-vocab': {
      const has = state.savedVocab.includes(action.id)
      return {
        ...state,
        savedVocab: has ? state.savedVocab.filter((i) => i !== action.id) : [...state.savedVocab, action.id],
      }
    }
    case 'add-attempt': {
      const first = !state.attempts.some((a) => a.activityId === action.attempt.activityId)
      const today = todayStr()
      let streak = state.streak
      if (state.lastActive !== today) {
        const y = new Date()
        y.setDate(y.getDate() - 1)
        const yStr = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`
        streak = state.lastActive === yStr ? state.streak + 1 : 1
      }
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
  reset: () => void
}

const AppCtx = createContext<Ctx | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial, load)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])

  const value: Ctx = {
    state,
    setRole: (role) => dispatch({ type: 'set-role', role }),
    signOut: () => dispatch({ type: 'sign-out' }),
    onboard: (name, pathway) => dispatch({ type: 'onboard', name, pathway }),
    setPathway: (pathway) => dispatch({ type: 'set-pathway', pathway }),
    setName: (name) => dispatch({ type: 'set-name', name }),
    toggleVocab: (id) => dispatch({ type: 'toggle-vocab', id }),
    completeAttempt: (a) =>
      dispatch({ type: 'add-attempt', attempt: { ...a, id: uid(), completedAt: Date.now() } }),
    addAssignment: (a) =>
      dispatch({ type: 'add-assignment', assignment: { ...a, id: uid(), createdAt: Date.now() } }),
    reset: () => dispatch({ type: 'reset' }),
  }

  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

export function useApp() {
  const ctx = useContext(AppCtx)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}