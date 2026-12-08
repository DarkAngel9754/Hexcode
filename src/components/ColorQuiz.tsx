import { useState } from 'react'
import { CHANNELS, describeColor, hexToRgb } from '../hexUtils'
import { QuizKind, QuizQuestion, makeQuestion } from '../quizQuestions'
import RoundSummary from './RoundSummary'
import { usePersistedState } from '../usePersistedState'
import { useProgress } from '../progress'
import { fx } from '../feedback'

const KINDS: [QuizKind, string][] = [
  ['read', 'Code → Color'],
  ['names', 'CSS names'],
  ['math', 'Color math'],
]

function ColoredCode({ code, size }: { code: string; size: string }) {
  return (
    <span className={`font-mono ${size}`}>
      <span className="text-gray-400">#</span>
      {CHANNELS.map((ch, i) => (
        <span key={ch.key} className={ch.text}>
          {code.slice(1 + i * 2, 3 + i * 2)}
        </span>
      ))}
    </span>
  )
}

// Three quick-fire question types: read a code, know the CSS names, and do math on codes
export default function ColorQuiz() {
  const [kind, setKind] = usePersistedState<QuizKind>('quiz.kind', 'read')
  const [question, setQuestion] = useState<QuizQuestion>(() => makeQuestion(kind))
  const [picked, setPicked] = useState<string | null>(null)
  const [streak, setStreak] = usePersistedState('quiz.streak', 0)
  const [best, setBest] = usePersistedState('quiz.best', 0)
  const [answered, setAnswered] = usePersistedState('quiz.answered', 0)
  const [correct, setCorrect] = usePersistedState('quiz.correct', 0)
  const { unlock, bump } = useProgress()

  const won = picked === question.answer

  function pick(option: string) {
    if (picked) return
    setPicked(option)
    setAnswered(n => n + 1)
    if (option !== question.answer) {
      fx.wrong()
      setStreak(0)
      return
    }
    fx.correct()
    const newStreak = streak + 1
    setCorrect(n => n + 1)
    setStreak(newStreak)
    setBest(b => Math.max(b, newStreak))
    if (newStreak >= 10) unlock('quiz10')
    if (question.kind === 'math' && bump('mathCorrect') >= 5) unlock('math5')
    if (question.kind === 'names' && bump('namesCorrect') >= 5) unlock('names5')
  }

  function next(nextKind: QuizKind = kind) {
    setQuestion(makeQuestion(nextKind))
    setPicked(null)
  }

  function switchKind(k: QuizKind) {
    setKind(k)
    next(k)
  }

  function resetStats() {
    setStreak(0)
    setBest(0)
    setAnswered(0)
    setCorrect(0)
  }

  return (
    <div className="space-y-3">
      {/* Question type */}
      <div className="grid grid-cols-3 gap-1">
        {KINDS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => switchKind(k)}
            className={`py-1.5 rounded-lg text-sm font-semibold transition ${
              kind === k ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-6 text-sm">
        {[
          [streak, 'streak', 'text-yellow-400'],
          [best, 'best', ''],
          [`${correct}/${answered}`, 'correct', ''],
        ].map(([value, label, color]) => (
          <div key={label} className="text-center">
            <div className={`text-2xl font-bold ${color}`}>{value}</div>
            <div className="text-gray-400">{label}</div>
          </div>
        ))}
      </div>
      {answered > 0 && (
        <button onClick={resetStats} className="w-full text-xs text-gray-500 hover:text-white transition -mt-2">
          Reset stats
        </button>
      )}

      {/* The question */}
      <div className="p-4 bg-gray-800 rounded-xl border border-gray-700 text-center space-y-2">
        <p className="text-sm text-gray-400">{question.prompt}</p>
        {question.code && <ColoredCode code={question.code} size="text-4xl tracking-wider" />}
        {question.cssName && (
          <p className="font-mono text-2xl">
            <span className="text-gray-400">color:</span> <span className="text-white">{question.cssName}</span>
            <span className="text-gray-400">;</span>
          </p>
        )}
      </div>

      {/* Options: swatches when the skill is reading a code, codes when it's reasoning about them */}
      <div className="grid grid-cols-2 gap-3">
        {question.options.map(option => {
          const isAnswer = option === question.answer
          const isPicked = option === picked
          let ring = 'border-gray-700 hover:border-gray-400'
          if (picked) {
            if (isAnswer) ring = 'border-green-400 ring-4 ring-green-400/40'
            else if (isPicked) ring = 'border-red-400 ring-4 ring-red-400/40'
            else ring = 'border-gray-700 opacity-60'
          }
          return question.swatchOptions ? (
            <button
              key={option}
              onClick={() => pick(option)}
              disabled={!!picked}
              className={`relative h-28 rounded-xl border-4 transition ${ring}`}
              style={{ backgroundColor: option }}
              aria-label={picked ? option : 'color option'}
            >
              {picked && (
                <span className="absolute bottom-1 left-0 right-0 text-center text-xs font-mono bg-gray-900/70 rounded mx-2 py-0.5">
                  {option} · {describeColor(hexToRgb(option))}
                </span>
              )}
            </button>
          ) : (
            <button
              key={option}
              onClick={() => pick(option)}
              disabled={!!picked}
              className={`rounded-xl border-4 bg-gray-800 overflow-hidden transition ${ring}`}
              aria-label={option}
            >
              <div className="py-3">
                <ColoredCode code={option} size="text-xl" />
              </div>
              {/* The color is only revealed after answering, so the code has to be read */}
              <div className="h-8 transition-colors" style={{ backgroundColor: picked ? option : 'transparent' }} />
            </button>
          )
        })}
      </div>

      {/* Result */}
      {picked && (
        <>
          <div className="p-3 bg-gray-700 rounded-lg text-center font-semibold">
            {won ? '🎉 Correct!' : `❌ Not quite. The answer was ${question.answer}.`}
          </div>
          {question.explain && <p className="text-sm text-blue-200 px-1">💡 {question.explain}</p>}
          {question.kind === 'read' && <RoundSummary target={question.answer} won={won} />}
          <button
            onClick={() => next()}
            className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition"
          >
            Next Question
          </button>
        </>
      )}
    </div>
  )
}
