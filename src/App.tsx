import { useState } from 'react'
import { CHANNELS, Difficulty, colorDistance, compareChannel, generateRandomColor, hexToRgb } from './hexUtils'
import HexDecoder from './components/HexDecoder'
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
  hint?: string
}

const ARROWS = { up: '⬆', down: '⬇', exact: '✓' }

function newRound(): GameState {
  return {
    color: generateRandomColor(),
    guesses: [],
    gameActive: true,
    won: false,
    feedback: '',
    hint: undefined,
  }
}

export default function App() {
  const [difficulty, setDifficulty] = usePersistedState<Difficulty>('difficulty', 'medium')
  const [score, setScore] = usePersistedState('score', 0)
  const [bestScore, setBestScore] = usePersistedState('bestScore', 0)
  const [gameState, setGameState] = useState<GameState>(newRound)
  const [inputValue, setInputValue] = useState('')
  const [showLesson, setShowLesson] = useState(false)
  const [mode, setMode] = useState<Mode>('guess')

  const showChannels = difficulty !== 'hard'
  const lastGuess = gameState.guesses[gameState.guesses.length - 1]

  function getHint(actualColor: string, difficulty: Difficulty): string {
    if (difficulty === 'easy') {
      return actualColor.substring(0, 3) + '***'
    } else if (difficulty === 'medium') {
      return actualColor.substring(0, 2) + '****'
    }
    return ''
  }

  function handleGuess() {
    const cleanInput = '#' + inputValue.replace(/#/g, '').toUpperCase()

    if (!/^#[0-9A-F]{6}$/.test(cleanInput)) {
      setGameState(prev => ({
        ...prev,
        feedback: '❌ A hex color is exactly 6 digits using 0–9 and A–F, like #3A7FC2'
      }))
      return
    }

    const newGuesses = [...gameState.guesses, cleanInput]

    if (cleanInput === gameState.color) {
      const pointsEarned = Math.max(100 - newGuesses.length * 10, 10)
      const newScore = score + pointsEarned
      setScore(newScore)
      setBestScore(b => Math.max(b, newScore))
      setGameState(prev => ({
        ...prev,
        gameActive: false,
        won: true,
        feedback: `🎉 Correct! +${pointsEarned} points`,
        guesses: newGuesses
      }))
    } else {
      const distance = colorDistance(cleanInput, gameState.color)
      let feedbackMsg = ''

      if (distance < 50) {
        feedbackMsg = '🔥 Very close!'
      } else if (distance < 100) {
        feedbackMsg = '🌡️ Getting closer'
      } else if (distance < 150) {
        feedbackMsg = '❄️ Far away'
      } else {
        feedbackMsg = '🧊 Very far'
      }

      setGameState(prev => ({
        ...prev,
        guesses: newGuesses,
        feedback: feedbackMsg
      }))
    }

    setInputValue('')
  }

  function giveUp() {
    setGameState(prev => ({
      ...prev,
      gameActive: false,
      won: false,
      feedback: '👀 Answer revealed. No points this round, but now you know how it works!'
    }))
    setInputValue('')
  }

  function nextRound() {
    setGameState(newRound())
    setInputValue('')
  }

  function resetGame() {
    setScore(0)
    setGameState(newRound())
    setInputValue('')
  }

  function toggleHint() {
    if (difficulty !== 'hard') {
      setGameState(prev => ({
        ...prev,
        hint: prev.hint ? undefined : getHint(prev.color, difficulty)
      }))
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white p-4">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-6 pt-8">
          <h1 className="text-4xl font-bold mb-2">HexCode Game</h1>
          <p className="text-gray-400">Guess the hex code for the color</p>
        </div>

        {/* Lesson */}
        <button
          onClick={() => setShowLesson(s => !s)}
          className="w-full mb-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition"
        >
          {showLesson ? '📕 Hide lesson' : '📘 Learn how hex codes work'}
        </button>
        {showLesson && <HexLesson />}

        {/* Mode Tabs */}
        <div className="mb-6 grid grid-cols-3 gap-1 p-1 bg-gray-800 rounded-lg">
          {([['guess', '🎮 Guess'], ['mix', '🎨 Mix it'], ['quiz', '🧠 Quiz']] as const).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-2 rounded-md font-semibold transition ${
                mode === m ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {mode === 'mix' && <MixPractice />}
        {mode === 'quiz' && <ColorQuiz />}
        {mode === 'guess' && <>
        {/* Difficulty Selector */}
        <div className="mb-8 flex gap-2 justify-center">
          {(['easy', 'medium', 'hard'] as const).map(level => (
            <button
              key={level}
              onClick={() => {
                setDifficulty(level)
                resetGame()
              }}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                difficulty === level
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              }`}
            >
              {level.charAt(0).toUpperCase() + level.slice(1)}
            </button>
          ))}
        </div>

        {/* Score */}
        <div className="text-center mb-8">
          <div className="text-3xl font-bold text-yellow-400">Score: {score}</div>
          <div className="text-sm text-gray-400">
            Best: {bestScore} · Guesses: {gameState.guesses.length}
          </div>
        </div>

        {/* Color Display: target on top, latest guess below for comparison */}
        <div className="mb-8">
          <div
            className="w-full h-48 rounded-xl shadow-lg border-4 border-gray-700 transition-all"
            style={{ backgroundColor: gameState.color }}
          />
          {lastGuess && gameState.gameActive && (
            <div className="flex items-center gap-2 mt-2 text-sm text-gray-400">
              <div className="flex-1 h-8 rounded-lg border-2 border-gray-700" style={{ backgroundColor: lastGuess }} />
              <span>your last guess</span>
            </div>
          )}
        </div>

        {/* Hint Button */}
        {difficulty !== 'hard' && gameState.gameActive && (
          <button
            onClick={toggleHint}
            className="w-full mb-4 px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg font-semibold transition"
          >
            {gameState.hint ? '🙈 Hide Hint' : '💡 Show Hint'}
          </button>
        )}

        {/* Hint Display */}
        {gameState.hint && gameState.gameActive && (
          <div className="mb-4 p-3 bg-purple-900 rounded-lg text-center font-mono text-lg">
            {gameState.hint}
          </div>
        )}

        {/* Input and Submit */}
        {gameState.gameActive ? (
          <div className="mb-4 space-y-2">
            <input
              type="text"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleGuess()}
              placeholder="#000000 or 000000"
              maxLength={8}
              className="w-full px-4 py-3 rounded-lg bg-gray-700 text-white placeholder-gray-400 font-mono text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <HexDecoder value={inputValue} />
            <button
              onClick={handleGuess}
              className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition"
            >
              Submit Guess
            </button>
            {gameState.guesses.length > 0 && (
              <button
                onClick={giveUp}
                className="w-full px-4 py-2 text-sm text-gray-400 hover:text-white transition"
              >
                Stuck? Reveal the answer
              </button>
            )}
          </div>
        ) : (
          <button
            onClick={nextRound}
            className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition mb-4"
          >
            Next Round
          </button>
        )}

        {/* Feedback */}
        {gameState.feedback && (
          <div className="mb-4 p-4 bg-gray-700 rounded-lg text-center font-semibold text-lg">
            {gameState.feedback}
          </div>
        )}

        {/* Per-channel coaching (easy & medium) */}
        {showChannels && lastGuess && gameState.gameActive && (
          <ChannelFeedback guess={lastGuess} target={gameState.color} difficulty={difficulty} />
        )}

        {/* Round breakdown */}
        {!gameState.gameActive && <RoundSummary target={gameState.color} won={gameState.won} />}

        {/* Guesses History */}
        {gameState.guesses.length > 0 && (
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">Your Guesses:</h3>
            <div className="space-y-1">
              {gameState.guesses.map((guess, idx) => {
                const guessRgb = hexToRgb(guess)
                const targetRgb = hexToRgb(gameState.color)
                return (
                  <div key={idx} className="flex items-center gap-2 text-sm">
                    <div
                      className="w-6 h-6 rounded border border-gray-500"
                      style={{ backgroundColor: guess }}
                    />
                    <span className="font-mono">
                      #
                      {CHANNELS.map((ch, i) => (
                        <span key={ch.key} className={ch.text}>
                          {guess.slice(1 + i * 2, 3 + i * 2)}
                        </span>
                      ))}
                    </span>
                    {showChannels && (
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

        {/* Reset Button */}
        <button
          onClick={resetGame}
          className="w-full px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg font-semibold transition text-gray-300"
        >
          Reset Game
        </button>
        </>}
      </div>
    </div>
  )
}
