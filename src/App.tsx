import { useEffect, useRef, useState } from 'react'
import {
  CHANNELS,
  LEVELS,
  Level,
  allowedNextDigits,
  colorDistance,
  compareChannel,
  describeColor,
  generateColorForLevel,
  getLevel,
  hexToRgb,
} from './hexUtils'
import HexDecoder from './components/HexDecoder'
import HexKeypad from './components/HexKeypad'
import ChannelFeedback from './components/ChannelFeedback'
import RoundSummary from './components/RoundSummary'
import HexLesson from './components/HexLesson'
import MixPractice from './components/MixPractice'
import ColorQuiz from './components/ColorQuiz'
import { usePersistedState } from './usePersistedState'

type Mode = 'guess' | 'mix' | 'quiz'

interface GameState {
  color: string
  guesses: string[]
  gameActive: boolean
  won: boolean
  feedback: string
  showHint: boolean
}

const ARROWS = { up: '⬆', down: '⬇', exact: '✓' }

function newRound(level: Level): GameState {
  return {
    color: generateColorForLevel(getLevel(level)),
    guesses: [],
    gameActive: true,
    won: false,
    feedback: '',
    showHint: false,
  }
}

export default function App() {
  const [levelId, setLevelId] = usePersistedState<Level>('level', 'basics')
  const [score, setScore] = usePersistedState('score', 0)
  const [bestScore, setBestScore] = usePersistedState('bestScore', 0)
  const [gameState, setGameState] = useState<GameState>(() => newRound(levelId))
  const [code, setCodeState] = useState('') // up to 6 hex digits, no '#'
  // Mirror of `code` that's current even between renders, so fast typing then Enter never reads a stale value
  const codeRef = useRef('')
  const [showLesson, setShowLesson] = useState(false)
  const [mode, setMode] = useState<Mode>('guess')

  const level = getLevel(levelId)
  const lastGuess = gameState.guesses[gameState.guesses.length - 1]
  const hint = level.hintDigits > 0 ? gameState.color.slice(0, 1 + level.hintDigits).padEnd(7, '•') : ''

  function setCode(next: string) {
    codeRef.current = next
    setCodeState(next)
  }

  function addDigit(digit: string) {
    if (codeRef.current.length < 6) setCode(codeRef.current + digit.toUpperCase())
  }

  function handleGuess() {
    if (codeRef.current.length !== 6) return
    const guess = '#' + codeRef.current
    const newGuesses = [...gameState.guesses, guess]

    if (guess === gameState.color) {
      const pointsEarned = Math.round(Math.max(100 - newGuesses.length * 10, 10) * level.multiplier)
      const newScore = score + pointsEarned
      setScore(newScore)
      setBestScore(b => Math.max(b, newScore))
      setGameState(prev => ({
        ...prev,
        gameActive: false,
        won: true,
        feedback: `🎉 Correct! +${pointsEarned} points`,
        guesses: newGuesses,
      }))
    } else {
      const distance = colorDistance(guess, gameState.color)
      let feedbackMsg = ''
      if (distance < 50) feedbackMsg = '🔥 Very close!'
      else if (distance < 100) feedbackMsg = '🌡️ Getting closer'
      else if (distance < 150) feedbackMsg = '❄️ Far away'
      else feedbackMsg = '🧊 Very far'

      setGameState(prev => ({ ...prev, guesses: newGuesses, feedback: feedbackMsg }))
    }
    setCode('')
  }

  // Physical keyboard: type hex digits anywhere on the page, Enter to guess
  useEffect(() => {
    if (mode !== 'guess' || !gameState.gameActive) return
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (/^[0-9a-f]$/i.test(e.key)) addDigit(e.key)
      else if (e.key === 'Backspace') setCode(codeRef.current.slice(0, -1))
      else if (e.key === 'Escape') setCode('')
      else if (e.key === 'Enter') handleGuess()
      else return
      e.preventDefault()
    }
    function onPaste(e: ClipboardEvent) {
      const digits = (e.clipboardData?.getData('text') ?? '').replace(/[^0-9a-f]/gi, '').slice(0, 6)
      if (digits) setCode(digits.toUpperCase())
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('paste', onPaste)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('paste', onPaste)
    }
  })

  function giveUp() {
    setGameState(prev => ({
      ...prev,
      gameActive: false,
      won: false,
      feedback: '👀 Answer revealed. No points, but now you know how it works!',
    }))
    setCode('')
  }

  function nextRound() {
    setGameState(newRound(levelId))
    setCode('')
  }

  function resetGame(newLevel: Level = levelId) {
    setScore(0)
    setGameState(newRound(newLevel))
    setCode('')
  }

  // The band under the target shows your typed code once complete, otherwise your last guess
  const bandColor = code.length === 6 ? '#' + code : gameState.gameActive ? lastGuess : undefined
  const bandLabel = code.length === 6 ? 'your code' : 'last guess'

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white px-4 pb-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between pt-3 pb-3">
          <h1 className="text-2xl font-bold">HexCode</h1>
          <button
            onClick={() => setShowLesson(s => !s)}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition"
          >
            {showLesson ? '📕 Hide lesson' : '📘 Learn hex'}
          </button>
        </div>
        {showLesson && <HexLesson />}

        {/* Mode Tabs */}
        <div className="mb-3 grid grid-cols-3 gap-1 p-1 bg-gray-800 rounded-lg">
          {([['guess', '🎮 Guess'], ['mix', '🎨 Mix it'], ['quiz', '🧠 Quiz']] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-2 py-1.5 rounded-md font-semibold transition ${
                mode === m ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'mix' && <MixPractice />}
        {mode === 'quiz' && <ColorQuiz />}
        {mode === 'guess' && (
          <div className="space-y-2.5">
            {/* Level Selector */}
            <div>
              <div className="grid grid-cols-4 gap-1">
                {LEVELS.map((l, i) => (
                  <button
                    key={l.id}
                    onClick={() => {
                      setLevelId(l.id)
                      resetGame(l.id)
                    }}
                    className={`py-1.5 rounded-lg text-sm font-semibold transition leading-tight ${
                      levelId === l.id ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    <span className="block text-[10px] opacity-70">Level {i + 1}</span>
                    {l.name}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-400 text-center mt-1">{level.blurb}</p>
            </div>

            {/* Stats + Hint */}
            <div className="flex items-center gap-3 text-sm">
              <span className="text-yellow-400 font-bold text-lg">{score}</span>
              <span className="text-gray-400">
                best {bestScore} · guess {gameState.guesses.length}
              </span>
              {hint && gameState.gameActive && (
                <button
                  onClick={() => setGameState(prev => ({ ...prev, showHint: !prev.showHint }))}
                  className="ml-auto px-2.5 py-1 bg-purple-700 hover:bg-purple-600 rounded-md font-mono font-semibold transition"
                >
                  {gameState.showHint ? hint : '💡 Hint'}
                </button>
              )}
            </div>

            {/* Target, with your code / last guess as a band underneath */}
            <div
              className={`relative rounded-xl overflow-hidden border-4 border-gray-700 shadow-lg transition-all ${
                lastGuess && gameState.gameActive ? 'h-24 sm:h-36' : 'h-32 sm:h-44'
              }`}
            >
              <div className="absolute inset-0 transition-colors" style={{ backgroundColor: gameState.color }} />
              {bandColor && (
                <div
                  className="absolute inset-x-0 bottom-0 h-1/3 border-t-2 border-gray-900/40 flex items-end justify-end p-1"
                  style={{ backgroundColor: bandColor }}
                >
                  <span className="text-[11px] bg-gray-900/70 rounded px-1.5 py-0.5">
                    {bandLabel} · {describeColor(hexToRgb(bandColor))}
                  </span>
                </div>
              )}
            </div>

            {/* Feedback: coaching levels fold the hot/cold verdict into the tip line to save space */}
            {level.coaching && lastGuess && gameState.gameActive ? (
              <ChannelFeedback
                guess={lastGuess}
                target={gameState.color}
                showOffBy={level.showOffBy}
                headline={gameState.feedback}
              />
            ) : (
              gameState.feedback && (
                <div className="py-2 px-3 bg-gray-700 rounded-lg text-center font-semibold">{gameState.feedback}</div>
              )
            )}

            {gameState.gameActive ? (
              <>
                <HexDecoder value={code} />
                <HexKeypad
                  value={code}
                  allowed={allowedNextDigits(level, code)}
                  onDigit={addDigit}
                  onBackspace={() => setCode(codeRef.current.slice(0, -1))}
                  onClear={() => setCode('')}
                  onSubmit={handleGuess}
                />
                {gameState.guesses.length > 0 && (
                  <button
                    onClick={giveUp}
                    className="w-full py-1 text-sm text-gray-400 hover:text-white transition"
                  >
                    Stuck? Reveal the answer
                  </button>
                )}
              </>
            ) : (
              <>
                <RoundSummary target={gameState.color} won={gameState.won} />
                <button
                  onClick={nextRound}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition"
                >
                  Next Round
                </button>
              </>
            )}

            {/* Guesses History */}
            {gameState.guesses.length > 0 && (
              <div className="pt-2">
                <h3 className="text-sm font-semibold text-gray-400 mb-2">Your Guesses:</h3>
                <div className="space-y-1">
                  {gameState.guesses.map((guess, idx) => {
                    const guessRgb = hexToRgb(guess)
                    const targetRgb = hexToRgb(gameState.color)
                    return (
                      <div key={idx} className="flex items-center gap-2 text-sm">
                        <div className="w-6 h-6 rounded border border-gray-500" style={{ backgroundColor: guess }} />
                        <span className="font-mono">
                          #
                          {CHANNELS.map((ch, i) => (
                            <span key={ch.key} className={ch.text}>
                              {guess.slice(1 + i * 2, 3 + i * 2)}
                            </span>
                          ))}
                        </span>
                        {level.coaching && (
                          <span className="ml-auto flex gap-2 text-xs text-gray-400">
                            {CHANNELS.map(ch => (
                              <span key={ch.key}>
                                <span className={ch.text}>{ch.name[0]}</span>
                                {ARROWS[compareChannel(guessRgb[ch.key], targetRgb[ch.key]).direction]}
                              </span>
                            ))}
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <button
              onClick={() => resetGame()}
              className="w-full py-1 text-sm text-gray-500 hover:text-white transition"
            >
              Reset score
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
