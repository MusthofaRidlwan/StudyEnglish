import { useMemo, useState } from 'react'
import {
  Button, Card, EmptyState, FilterChip, Icon, PageHeader, Pill, ProgressBar, SpeakButton, VocabRow, toneBg,
} from '../components'
import { vocabEntries } from '../data'
import { shuffle, unique } from '../lib'
import { navigate } from '../router'
import { useApp } from '../store'
import type { VocabEntry } from '../types'

export function Vocabulary() {
  const { state, toggleVocab, completeAttempt } = useApp()
  const [topic, setTopic] = useState('All')
  const [q, setQ] = useState('')
  const [savedOnly, setSavedOnly] = useState(false)
  const [review, setReview] = useState(false)

  const topics = ['All', ...unique(vocabEntries.map((v) => v.topic))]
  const filtered = vocabEntries.filter(
    (v) =>
      (topic === 'All' || v.topic === topic) &&
      (!savedOnly || state.savedVocab.includes(v.id)) &&
      (v.term.toLowerCase().includes(q.toLowerCase()) || v.meaning.toLowerCase().includes(q.toLowerCase()))
  )

  const deck = useMemo<VocabEntry[]>(() => {
    const saved = vocabEntries.filter((v) => state.savedVocab.includes(v.id))
    if (saved.length >= 4) return saved
    if (filtered.length >= 4) return filtered
    return vocabEntries
  }, [state.savedVocab, filtered])

  return (
    <div>
      <PageHeader title="Vocabulary Bank" subtitle="Words in context, saved for review" back={() => navigate('/learn')} />
      <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        <div className="relative">
          <Icon name="search" className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search a word or meaning..." className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {topics.map((t) => <FilterChip key={t} active={topic === t} onClick={() => setTopic(t)}>{t}</FilterChip>)}
        </div>

        <div className="flex gap-2">
          <FilterChip active={!savedOnly} onClick={() => setSavedOnly(false)}>All words</FilterChip>
          <FilterChip active={savedOnly} onClick={() => setSavedOnly(true)}>My vocabulary ({state.savedVocab.length})</FilterChip>
        </div>

        <Card className="p-4 flex items-center gap-3 bg-indigo-50 border-indigo-200">
          <span className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center"><Icon name="cards" /></span>
          <div className="flex-1">
            <p className="font-bold text-slate-900 text-sm">Review session</p>
            <p className="text-xs text-slate-600">Flashcards and a quick quiz from {Math.min(deck.length, 5)} words.</p>
          </div>
          <Button size="sm" onClick={() => setReview(true)}>Start</Button>
        </Card>

        {filtered.length === 0 ? (
          <EmptyState title="No words found" desc="Try a different search or save some words first." />
        ) : (
          <div className="space-y-2">
            {filtered.map((v) => (
              <VocabRow key={v.id} v={v} saved={state.savedVocab.includes(v.id)} onToggle={() => toggleVocab(v.id)} />
            ))}
          </div>
        )}
      </div>

      {review && (
        <ReviewSession
          deck={deck}
          onClose={() => setReview(false)}
          onComplete={() => {
            completeAttempt({ module: 'vocabulary', activityId: 'vocab-review', title: 'Vocabulary review session' })
            setReview(false)
          }}
        />
      )}
    </div>
  )
}

function ReviewSession({ deck, onClose, onComplete }: { deck: VocabEntry[]; onClose: () => void; onComplete: () => void }) {
  const [tab, setTab] = useState<'flashcards' | 'quiz'>('flashcards')
  const [idx, setIdx] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const quiz = useMemo(() => {
    const base = shuffle(deck).slice(0, 5)
    return base.map((v) => {
      const others = shuffle(deck.filter((x) => x.id !== v.id)).slice(0, 3)
      const options = shuffle([v, ...others])
      return { entry: v, options, answer: options.findIndex((o) => o.id === v.id) }
    })
  }, [deck])

  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [quizSubmitted, setQuizSubmitted] = useState(false)
  const quizScore = quiz.filter((q, i) => answers[i] === q.answer).length

  const current = deck[Math.min(idx, deck.length - 1)]

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3">
          <h2 className="font-bold text-slate-900 flex-1">Review session</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100" aria-label="Close"><Icon name="x" /></button>
        </div>
        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setTab('flashcards')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${tab === 'flashcards' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>Flashcards</button>
            <button onClick={() => setTab('quiz')} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${tab === 'quiz' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}`}>Quiz</button>
          </div>

          {tab === 'flashcards' && current && (
            <div>
              <button
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-[180px] rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center flex flex-col items-center justify-center"
              >
                {!flipped ? (
                  <>
                    <p className="text-2xl font-extrabold text-slate-900">{current.term}</p>
                    <p className="text-xs text-slate-400 mt-2">Tap to reveal meaning</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-bold text-indigo-700">{current.meaning}</p>
                    <p className="text-sm text-slate-600 mt-2 italic">"{current.example}"</p>
                  </>
                )}
              </button>
              <div className="flex items-center justify-between mt-3">
                <Button variant="secondary" size="sm" onClick={() => { setIdx((i) => Math.max(0, i - 1)); setFlipped(false) }}>Previous</Button>
                <span className="text-xs text-slate-500">{idx + 1} / {deck.length}</span>
                {idx < deck.length - 1 ? (
                  <Button size="sm" onClick={() => { setIdx((i) => i + 1); setFlipped(false) }}>Next</Button>
                ) : (
                  <Button size="sm" variant="success" onClick={() => setTab('quiz')}>Go to quiz</Button>
                )}
              </div>
            </div>
          )}

          {tab === 'quiz' && (
            <div className="space-y-3">
              {quiz.map((q, qi) => (
                <Card key={qi} className="p-3">
                  <p className="text-sm font-semibold text-slate-800">{qi + 1}. What does “{q.entry.meaning}” mean?</p>
                  <div className="mt-2 space-y-1.5">
                    {q.options.map((o, oi) => {
                      const selected = answers[qi] === oi
                      const correct = quizSubmitted && oi === q.answer
                      const wrong = quizSubmitted && selected && oi !== q.answer
                      return (
                        <button
                          key={oi}
                          disabled={quizSubmitted}
                          onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                          className={`w-full text-left text-sm rounded-lg border px-3 py-2 ${correct ? 'border-emerald-400 bg-emerald-50' : wrong ? 'border-rose-400 bg-rose-50' : selected ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200'}`}
                        >
                          {o.term}
                        </button>
                      )
                    })}
                  </div>
                </Card>
              ))}
              {!quizSubmitted ? (
                <Button className="w-full" disabled={Object.keys(answers).length < quiz.length} onClick={() => setQuizSubmitted(true)}>Check answers</Button>
              ) : (
                <Card className="p-4 bg-emerald-50 border-emerald-200">
                  <p className="font-bold text-emerald-800">Quiz score: {quizScore}/{quiz.length}</p>
                  <Button className="w-full mt-3" onClick={onComplete}>Finish review (+10 points)</Button>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}