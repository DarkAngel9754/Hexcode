import { useState, useCallback, useRef, useEffect } from 'react'

type Difficulty = 'easy' | 'medium' | 'hard'
type GameState = 'menu' | 'playing' | 'won'

interface GuessResult {
  guess: string
  distance: number
}

const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', hintChars: 3, description: 'First 3 characters shown' },
  medium: { label: 'Medium', hintChars: 2, description: 'First 2 characters shown' },
  hard: { label: 'Hard', hintChars: 0, description: 'No hints allowed' },
} as const

function generateRandomHex(): string {
  return Math.floor(Math.random() * 0xffffff)
    .toString(16)
    .padStart(6, '0')
    .toUpperCase()
}

function hexToRgb(hex: string): [number, number, number] | null {
  if (hex.length !== 6) return null
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  if (isNaN(r) || isNaN(g) || isNaN(b)) return null
  return [r, g, b]
}

function colorDistance(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1)
  const rgb2 = hexToRgb(hex2)
  if (!rgb1 || !rgb2) return 999
  return Math.sqrt(
    Math.pow(rgb1[0] - rgb2[0], 2) +
    Math.pow(rgb1[1] - rgb2[1], 2) +
    Math.pow(rgb1[2] - rgb2[2], 2)
  )
}

function getProximityFeedback(distance: number): { message: string; className: string } {
  if (distance === 0) return { message: 'Perfect match!', className: 'text-green-400 font-bold' }
  if (distance < 10) return { message: 'Incredibly close!', className: 'text-green-400' }
  if (distance < 30) return { message: 'Very close!', className: 'text-lime-400' }
  if (distance < 60) return { message: 'Close!', className: 'text-yellow-400' }
  if (distance < 100) return { message: 'Getting warmer', className: 'text-orange-400' }
  if (distance < 150) return { message: 'Not very close', className: 'text-red-400' }
  return { message: 'Way off!', className: 'text-red-600' }
}

function isValidHexInput(value: string): boolean {
  return /^[0-9A-Fa-f]{0,6}$/.test(value)
}

function calculateScore(guessCount: number): number {
  return Math.max(10, 100 - (guessCount - 1) * 10)
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>('menu')
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [currentColor, setCurrentColor] = useState<string>('')
  const [guess, setGuess] = useState<string>('')
  const [guessResults, setGuessResults] = useState<GuessResult[]>([])
  const [totalScore, setTotalScore] = useState<number>(0)
  const [round, setRound] = useState<number>(1)
  const [roundScore, setRoundScore] = useState<number>(0)
  const [showHint, setShowHint] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const inputRef = useRef<HTMLInputElement>(null)

  const config = DIFFICULTY_CONFIG[difficulty]

  const startGame = useCallback((diff: Difficulty) => {
    setDifficulty(diff)
    setCurrentColor(generateRandomHex())
    setGuess('')
    setGuessResults([])
    setRound(1)
    setTotalScore(0)
    setRoundScore(0)
    setShowHint(false)
    setError('')
    setGameState('playing')
  }, [])

  const nextRound = useCallback(() => {
    setCurrentColor(generateRandomHex())
    setGuess('')
    setGuessResults([])
    setRound((r) => r + 1)
    setRoundScore(0)
    setShowHint(false)
    setError('')
    setGameState('playing')
  }, [])

  useEffect(() => {
    if (gameState === 'playing') {
      inputRef.current?.focus()
    }
  }, [gameState])

  const handleGuess = useCallback(() => {
    const cleaned = guess.toUpperCase().replace('#', '')
    if (cleaned.length !== 6 || !/^[0-9A-F]{6}$/.test(cleaned)) {
      setError('Enter a valid 6-character hex code (e.g. FF5733)')
      return
    }
    setError('')

    const distance = colorDistance(cleaned, currentColor)
    const newResults = [...guessResults, { guess: cleaned, distance }]
    setGuessResults(newResults)
    setGuess('')

    if (distance === 0) {
      const score = calculateScore(newResults.length)
      setRoundScore(score)
      setTotalScore((s) => s + score)
      setGameState('won')
    }
  }, [guess, guessResults, currentColor])

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleGuess()
    },
    [handleGuess]
  )

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace('#', '').toUpperCase()
    if (isValidHexInput(value) && value.length <= 6) {
      setGuess(value)
      setError('')
    }
  }, [])

  if (gameState === 'menu') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-bold text-white mb-3 tracking-tight">HexCode</h1>
            <p className="text-gray-400">Guess the color's hex code</p>
          </div>

          <div className="space-y-3 mb-8">
            {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((diff) => {
              const conf = DIFFICULTY_CONFIG[diff]
              const colorClasses =
                diff === 'easy'
                  ? 'bg-green-900/40 hover:bg-green-900/70 border border-green-700/50 text-green-400'
                  : diff === 'medium'
                  ? 'bg-yellow-900/40 hover:bg-yellow-900/70 border border-yellow-700/50 text-yellow-400'
                  : 'bg-red-900/40 hover:bg-red-900/70 border border-red-700/50 text-red-400'
              return (
                <button
                  key={diff}
                  onClick={() => startGame(diff)}
                  className={`w-full p-4 rounded-xl text-left transition-all ${colorClasses}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-lg">{conf.label}</span>
                    <span className="text-gray-400 text-sm">{conf.description}</span>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
            <h2 className="text-white font-semibold mb-2">How to play</h2>
            <ul className="text-gray-400 text-sm space-y-1">
              <li>• A random color is shown — guess its hex code</li>
              <li>• Type 6 hex characters (e.g. <span className="font-mono text-gray-300">FF5733</span>)</li>
              <li>• Get proximity feedback on each guess</li>
              <li>• Score: 100 pts minus 10 per extra guess</li>
            </ul>
          </div>
        </div>
      </div>
    )
  }

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center">
          <div
            className="w-36 h-36 rounded-full mx-auto mb-6 shadow-2xl border-4 border-white/10"
            style={{ backgroundColor: `#${currentColor}` }}
          />
          <h2 className="text-3xl font-bold text-white mb-1">
            {guessResults.length === 1 ? 'First try!' : `Got it in ${guessResults.length} guesses!`}
          </h2>
          <p className="text-gray-400 mb-2">
            Answer: <span className="font-mono text-white">#{currentColor}</span>
          </p>
          <p className="text-2xl font-semibold text-yellow-400 mb-1">+{roundScore} pts</p>
          <p className="text-gray-500 mb-8">
            Total: <span className="text-white font-semibold">{totalScore}</span>
          </p>

          <div className="flex gap-3 justify-center">
            <button
              onClick={nextRound}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Next Color
            </button>
            <button
              onClick={() => setGameState('menu')}
              className="bg-gray-700 hover:bg-gray-600 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              Menu
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => setGameState('menu')}
            className="text-gray-500 hover:text-gray-300 transition-colors text-sm"
          >
            ← Menu
          </button>
          <span className="text-gray-500 text-sm">Round {round}</span>
          <span className="text-yellow-400 font-semibold">{totalScore} pts</span>
        </div>

        <div
          className="w-full h-48 rounded-2xl mb-6 shadow-2xl border border-white/10"
          style={{ backgroundColor: `#${currentColor}` }}
        />

        {config.hintChars > 0 && (
          <div className="text-center mb-4 h-6">
            {showHint ? (
              <p className="text-gray-400 text-sm">
                Hint:{' '}
                <span className="font-mono text-white">
                  #{currentColor.substring(0, config.hintChars)}
                  <span className="text-gray-700">{'_'.repeat(6 - config.hintChars)}</span>
                </span>
              </p>
            ) : (
              <button
                onClick={() => setShowHint(true)}
                className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
              >
                Show hint
              </button>
            )}
          </div>
        )}

        <div className="flex gap-2 mb-2">
          <div className="flex-1 flex items-center bg-gray-800 rounded-xl px-4 border border-gray-700 focus-within:border-indigo-500 transition-colors">
            <span className="text-gray-500 mr-1 font-mono text-lg">#</span>
            <input
              ref={inputRef}
              type="text"
              value={guess}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              maxLength={6}
              placeholder="RRGGBB"
              className="flex-1 bg-transparent text-white font-mono text-lg py-3 outline-none placeholder-gray-700 uppercase tracking-widest"
            />
            {guess.length === 6 && (
              <div
                className="w-6 h-6 rounded-full border border-gray-600 ml-2 flex-shrink-0"
                style={{ backgroundColor: `#${guess}` }}
              />
            )}
          </div>
          <button
            onClick={handleGuess}
            disabled={guess.length !== 6}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-800 disabled:text-gray-600 text-white font-semibold px-5 rounded-xl transition-colors"
          >
            Guess
          </button>
        </div>

        {error && <p className="text-red-400 text-sm mb-3 text-center">{error}</p>}

        <div className="mt-4 space-y-2">
          {[...guessResults].reverse().map((result, idx) => {
            const feedback = getProximityFeedback(result.distance)
            return (
              <div
                key={idx}
                className="flex items-center gap-3 bg-gray-800 rounded-xl px-4 py-3 border border-gray-700/50"
              >
                <div
                  className="w-8 h-8 rounded-lg flex-shrink-0 border border-gray-700"
                  style={{ backgroundColor: `#${result.guess}` }}
                />
                <span className="font-mono text-white flex-1 tracking-wider">
                  #{result.guess}
                </span>
                <span className={`text-sm ${feedback.className}`}>{feedback.message}</span>
                <span className="text-gray-600 text-xs tabular-nums">
                  Δ{Math.round(result.distance)}
                </span>
              </div>
            )
          })}
          {guessResults.length === 0 && (
            <p className="text-center text-gray-700 text-sm py-2">Your guesses will appear here</p>
          )}
        </div>
      </div>
    </div>
  )
}
