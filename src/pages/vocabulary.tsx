import React, { useMemo, useState } from 'react'
import { useApp } from '../store'
import { Banner, Button, Card, Chip, ChipRow, EmptyState, Icon, Option, Page, PageHeader, Pill, ProgressBar, Segmented, Sheet, SpeakButton } from '../components'
import { vocabEntries } from '../data'
import { haptic, shuffle, stagger, unique } from '../lib'
import type { VocabEntry } from '../types'

const TOPICS = ['All', ...unique(vocabEntries.map((v) => v.topic))]

export function Vocabulary() {
  const { state, toggleVocab } = useApp()
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('All')
  const [savedOnly, setSavedOnly] = useState(false)
  const [deck, setDeck] = useState<VocabEntry[] | null>(null)

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase()
    return vocabEntries.filter(
      (v) =>
        (topic === 'All' || v.topic === topic) &&
        (!savedOnly || state.savedVocab.includes(v.id)) &&
        (!s || v.term.toLowerCase().includes(s) || v.meaning.toLowerCase().includes(s))
    )
  }, [q, topic, savedOnly, state.savedVocab])

  // The review deck is fixed when the session starts, so it never reshuffles while you study.
  function startReview() {
    const pool = vocabEntries.filter((v) => state.savedVocab.includes(v.id))
    const base = pool.length >= 4 ? pool : filtered.length >= 4 ? filtered : vocabEntries
    setDeck(shuffle(base).slice(0, 8))
  }

  return (
    <div>
      <PageHeader
        title="Vocabulary"
        subtitle={`${state.savedVocab.length} saved · ${vocabEntries.length} words`}
        back="/learn"
        right={<Button size="sm" onClick={startReview} className="mr-1"><Icon name="cards" className="w-4 h-4" />Review</Button>}
      />
      <Page className="space-y-4">
        <div className="relative animate-slide-up">
          <Icon name="search" className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input className="field pl-12" placeholder="Search a word or meaning" value={q} onChange={(e) => setQ(e.target.value)} inputMode="search" enterKeyHint="search" />
          {q && (
            <button onClick={() => setQ('')} aria-label="Clear" className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-slate-400 active:bg-slate-100">
              <Icon name="x" className="w-4 h-4" />
            </button>
          )}
        </div>

        <ChipRow>
          <Chip active={savedOnly} onClick={() => setSavedOnly((s) => !s)}>★ Saved</Chip>
          {TOPICS.map((t) => <Chip key={t} active={topic === t} onClick={() => setTopic(t)}>{t}</Chip>)}
        </ChipRow>

        {filtered.length === 0 ? (
          <EmptyState icon="search" title="No words found" text={savedOnly ? 'Tap the star on a word to save it.' : 'Try a different search or topic.'} />
        ) : (
          <div className="space-y-2.5">
            {filtered.map((v, i) => {
              const saved = state.savedVocab.includes(v.id)
              return (
                <Card as="div" key={v.id} className="p-4 animate-slide-up" style={stagger(i)}>
                  <div className="flex items-start gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-[17px] font-extrabold leading-tight">{v.term}</p>
                        <Pill tone="emerald">{v.pos}</Pill>
                      </div>
                      <p className="text-[15px] text-slate-600 mt-1">{v.meaning}</p>
                      <p className="text-sm text-slate-500 italic mt-2 leading-relaxed border-l-2 border-indigo-200 pl-3">{v.example}</p>
                      <div className="mt-3"><SpeakButton text={v.term} label="Listen" size="sm" /></div>
                    </div>
                    <button
                      onClick={() => toggleVocab(v.id)}
                      aria-label={saved ? 'Remove from saved' : 'Save word'}
                      aria-pressed={saved}
                      className={`w-11 h-11 -mr-1 -mt-1 rounded-full flex items-center justify-center transition-all duration-300 ease-spring active:scale-75 ${saved ? 'text-amber-500 bg-amber-50' : 'text-slate-300 active:bg-slate-100'}`}
                    >
                      <Icon name="star" className={`w-6 h-6 transition-transform duration-300 ease-spring ${saved ? 'scale-110' : ''}`} />
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </Page>
      {deck && <Sheet title="Vocabulary review" onClose={() => setDeck(null)}>{(close) => <ReviewSession deck={deck} close={close} />}</Sheet>}
    </div>
  )
}

function ReviewSession({ deck, close }: { deck: VocabEntry[]; close: () => void }) {
  const { completeAttempt } = useApp()
  const [mode, setMode] = useState<'cards' | 'quiz'>('cards')
  const [i, setI] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const quiz = useMemo(
    () =>
      deck.slice(0, 5).map((v) => {
        const wrong = shuffle(vocabEntries.filter((x) => x.id !== v.id)).slice(0, 3).map((x) => x.meaning)
        const options = shuffle([v.meaning, ...wrong])
        return { v, options, answer: options.indexOf(v.meaning) }
      }),
    [deck]
  )
  const [qi, setQi] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)

  function next() {
    if (picked === null) return
    if (qi + 1 >= quiz.length) {
      setFinished(true)
      completeAttempt({ module: 'vocabulary', activityId: 'vocab-review', title: 'Vocabulary review', score, total: quiz.length })
    } else {
      setQi(qi + 1)
      setPicked(null)
    }
  }
  function choose(oi: number) {
    if (picked !== null) return
    haptic(oi === quiz[qi].answer ? 12 : 25)
    setPicked(oi)
    if (oi === quiz[qi].answer) setScore((s) => s + 1)
  }

  const card = deck[i]

  return (
    <div className="space-y-4">
      <Segmented options={[{ value: 'cards', label: 'Flashcards' }, { value: 'quiz', label: 'Quiz' }]} value={mode} onChange={(m) => { setMode(m); setFlipped(false) }} />

      {mode === 'cards' ? (
        <div className="space-y-4 animate-fade-up">
          <ProgressBar value={((i + 1) / deck.length) * 100} />
          <div className="flip-scene">
            <button
              onClick={() => { setFlipped((f) => !f); haptic(6) }}
              aria-label="Flip card"
              className={`flip-inner h-56 w-full block ${flipped ? 'is-flipped' : ''}`}
            >
              <span className="flip-face rounded-3xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex flex-col items-center justify-center p-6 text-center shadow-card">
                <span className="text-[11px] font-extrabold tracking-[.14em] uppercase text-indigo-100">Word</span>
                <span className="text-3xl font-extrabold mt-2 leading-tight">{card.term}</span>
                <span className="text-sm text-indigo-100 mt-3">Tap to reveal meaning</span>
              </span>
              <span className="flip-face flip-back rounded-3xl bg-white border border-slate-200 text-slate-900 flex flex-col items-center justify-center p-6 text-center shadow-card">
                <span className="text-xl font-extrabold leading-snug">{card.meaning}</span>
                <span className="text-sm text-slate-500 italic mt-3 leading-relaxed">{card.example}</span>
              </span>
            </button>
          </div>
          <div className="flex items-center justify-center"><SpeakButton text={card.term} label="Listen" /></div>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" disabled={i === 0} onClick={() => { setI(i - 1); setFlipped(false) }}><Icon name="left" className="w-4 h-4" />Previous</Button>
            {i + 1 < deck.length
              ? <Button onClick={() => { setI(i + 1); setFlipped(false) }}>Next<Icon name="right" className="w-4 h-4" /></Button>
              : <Button variant="success" onClick={() => setMode('quiz')}>Start quiz</Button>}
          </div>
          <p className="text-center text-xs text-slate-400 tabular-nums">{i + 1} / {deck.length}</p>
        </div>
      ) : finished ? (
        <div className="space-y-4">
          <Banner tone="emerald" icon="trophy" title={`You scored ${score}/${quiz.length}`}>Words you keep practising become easy to remember.</Banner>
          <Button full onClick={close}>Done</Button>
        </div>
      ) : (
        <div key={qi} className="space-y-3 animate-fade-up">
          <ProgressBar value={((qi + (picked !== null ? 1 : 0)) / quiz.length) * 100} tone="emerald" />
          <p className="text-xs font-bold text-slate-400 tabular-nums">Question {qi + 1} of {quiz.length}</p>
          <p className="text-[17px] font-bold leading-snug">What does <span className="text-indigo-600">“{quiz[qi].v.term}”</span> mean?</p>
          <div className="space-y-2">
            {quiz[qi].options.map((o, oi) => (
              <Option
                key={oi}
                label={o}
                letter={'ABCD'[oi]}
                disabled={picked !== null}
                state={picked === null ? 'idle' : oi === quiz[qi].answer ? 'correct' : oi === picked ? 'wrong' : 'idle'}
                onClick={() => choose(oi)}
              />
            ))}
          </div>
          <Button full disabled={picked === null} onClick={next}>{qi + 1 >= quiz.length ? 'Finish' : 'Next question'}</Button>
        </div>
      )}
    </div>
  )
}
