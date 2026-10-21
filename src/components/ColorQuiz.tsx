import { useState } from 'react'
import { CHANNELS, ChannelKey, Rgb, colorDistance, describeColor, generateRandomColor, hexToRgb } from '../hexUtils'
import RoundSummary from './RoundSummary'
import { usePersistedState } from '../usePersistedState'

const MIN_GAP = 60 // every swatch must be at least this far from every other one

function toPair(value: number): string {
  return value.toString(16).padStart(2, '0').toUpperCase()
}

function rgbToHex({ r, g, b }: Rgb): string {
  return '#' + toPair(r) + toPair(g) + toPair(b)
}

// Nudge one or two channels of the answer so the wrong options look plausible but distinct
function makeDistractor(answer: Rgb): string {
  const keys: ChannelKey[] = ['r', 'g', 'b']
  const rgb: Rgb = { ...answer }
  const count = Math.random() < 0.5 ? 1 : 2
  for (const key of keys.sort(() => Math.random() - 0.5).slice(0, count)) {
    const shift = (60 + Math.floor(Math.random() * 90)) * (Math.random() < 0.5 ? -1 : 1)
    rgb[key] = Math.min(255, Math.max(0, rgb[key] + shift))
  }
  return rgbToHex(rgb)
}

interface Question {
  answer: string
  options: string[]
}

function makeQuestion(): Question {
  const answer = generateRandomColor()
  const options = [answer]
  let attempts = 0
  while (options.length < 4 && attempts < 200) {
    attempts++
    const candidate = makeDistractor(hexToRgb(answer))
    if (options.every(o => colorDistance(o, candidate) >= MIN_GAP)) options.push(candidate)
  }
  // Extremely rare fallback: fill with fully random colors if nudging kept colliding (e.g. answer near white)
  while (options.length < 4) options.push(generateRandomColor())
  return { answer, options: options.sort(() => Math.random() - 0.5) }
}

// Reverse of the guessing game: read a code, pick the swatch it makes
export default function ColorQuiz() {
  const [question, setQuestion] = useState<Question>(makeQuestion)
  const [picked, setPicked] = useState<string | null>(null)
  const [streak, setStreak] = usePersistedState('quiz.streak', 0)
  const [best, setBest] = usePersistedState('quiz.best', 0)
  const [answered, setAnswered] = usePersistedState('quiz.answered', 0)
  const [correct, setCorrect] = usePersistedState('quiz.correct', 0)

  const answerRgb = hexToRgb(question.answer)
  const won = picked === question.answer

  function pick(option: string) {
    if (picked) return
    setPicked(option)
    setAnswered(n => n + 1)
    if (option === question.answer) {
      setCorrect(n => n + 1)
      setStreak(s => {
        setBest(b => Math.max(b, s + 1))
        return s + 1
      })
    } else {
      setStreak(0)
    }
  }

  function next() {
    setQuestion(makeQuestion())
    setPicked(null)
  }

  function resetStats() {
    setStreak(0)
    setBest(0)
    setAnswered(0)
    setCorrect(0)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-400 text-center">Read the code, then tap the color it makes.</p>

      {/* Stats */}
      <div className="flex justify-center gap-6 text-sm">
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-400">{streak}</div>
          <div className="text-gray-400">streak</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">{best}</div>
          <div className="text-gray-400">best</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold">
            {correct}/{answered}
          </div>
          <div className="text-gray-400">correct</div>
        </div>
      </div>
      {answered > 0 && (
        <button onClick={resetStats} className="w-full text-xs text-gray-500 hover:text-white transition -mt-2">
          Reset stats
        </button>
      )}

      {/* The code to read */}
      <div className="p-4 bg-gray-800 rounded-xl border border-gray-700 text-center">
        <div className="font-mono text-4xl tracking-wider">
          <span className="text-gray-400">#</span>
          {CHANNELS.map((ch, i) => (
            <span key={ch.key} className={ch.text}>
              {question.answer.slice(1 + i * 2, 3 + i * 2)}
            </span>
          ))}
        </div>
        {!picked && (
          <div className="flex justify-center gap-4 mt-2 text-xs text-gray-400">
            {CHANNELS.map(ch => (
              <span key={ch.key}>
                <span className={ch.text}>{ch.name}</span> {answerRgb[ch.key]}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Swatches */}
      <div className="grid grid-cols-2 gap-3">
        {question.options.map(option => {
          const isAnswer = option === question.answer
          const isPicked = option === picked
          let ring = 'border-gray-700 hover:border-gray-400'
          if (picked) {
            if (isAnswer) ring = 'border-green-400 ring-4 ring-green-400/40'
            else if (isPicked) ring = 'border-red-400 ring-4 ring-red-400/40'
            else ring = 'border-gray-700 opacity-50'
          }
          return (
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
          )
        })}
      </div>

      {/* Result */}
      {picked && (
        <>
          <div className="p-4 bg-gray-700 rounded-lg text-center font-semibold text-lg">
            {won ? '🎉 Correct!' : `❌ Not quite. You picked ${describeColor(hexToRgb(picked))}.`}
          </div>
          <RoundSummary target={question.answer} won={won} />
          <button
            onClick={next}
            className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition"
          >
            Next Question
          </button>
        </>
      )}
    </div>
  )
}
