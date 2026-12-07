export type Role = 'student' | 'teacher'
export type Pathway = 'speaking' | 'listening' | 'balanced'
export type Level = 'B1' | 'B2'
export type ModuleKey = 'listening' | 'speaking' | 'vocabulary' | 'pronunciation' | 'challenge'

export interface Question {
  id: string
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export interface ListeningActivity {
  id: string
  title: string
  topic: string
  level: Level
  minutes: number
  accent: string
  objective: string
  segments: { speaker: string; text: string }[]
  questions: Question[]
  vocabIds: string[]
}

export interface Roleplay {
  id: string
  title: string
  topic: string
  level: Level
  minutes: number
  scenario: string
  learnerRole: string
  goal: string
  usefulExpressions: string[]
  guidedPrompts: string[]
  freePrompt: string
  sampleResponse: string
  vocabIds: string[]
}

export interface VocabEntry {
  id: string
  term: string
  meaning: string
  example: string
  topic: string
  pos: string
}

export interface PronunciationItem { text: string; hint?: string }
export interface PronunciationSet {
  id: string
  title: string
  type: 'Minimal pairs' | 'Word stress' | 'Sentence practice'
  description: string
  items: PronunciationItem[]
}

export type ChallengeKind = 'talk' | 'guess' | 'listen' | 'picture' | 'dialogue' | 'mission'

export interface DialogueBlank {
  before: string
  after: string
  options: string[]
  answer: number
}

export interface Challenge {
  id: string
  title: string
  kind: ChallengeKind
  description: string
  minutes: number
  instructions: string
  prompt: string
  speakText?: string
  scene?: string
  quiz?: Question[]
  dialogue?: DialogueBlank[]
  minWords?: number
}

export interface Attempt {
  id: string
  module: ModuleKey
  activityId: string
  title: string
  score?: number
  total?: number
  completedAt: number
}

export interface Assignment {
  id: string
  activityId: string
  title: string
  instructions: string
  due: string
  createdAt: number
}

export interface AppState {
  role: Role | null
  name: string
  pathway: Pathway
  onboarded: boolean
  savedVocab: string[]
  attempts: Attempt[]
  points: number
  streak: number
  lastActive: string | null
  assignments: Assignment[]
}