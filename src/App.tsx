import { useEffect, useState } from 'react'
import {
  CHANNELS,
  ChannelKey,
  LEVELS,
  Level,
  allowedNextDigits,
  compareChannel,
  describeColor,
  generateColorForLevel,
  getLevel,
  hexToRgb,
  hotColdVerdict,
  matchAccuracy,
  partialCreditPoints,
} from './hexUtils'
import HexDecoder from './components/HexDecoder'
import HexKeypad from './components/HexKeypad'
import ChannelFeedback from './components/ChannelFeedback'
import RoundSummary from './components/RoundSummary'
import HexLesson from './components/HexLesson'
import MixPractice from './components/MixPractice'
import ColorQuiz from './components/ColorQuiz'
import DailyChallenge from './components/DailyChallenge'
import Tutorial from './components/Tutorial'
import { usePersistedState } from './usePersistedState'
import { useHexEntry } from './useHexEntry'
import ProfilePanel from './components/ProfilePanel'
import { Challenge, challengeUrl, readChallengeFromHash } from './challenge'
import { useProgress } from './progress'
import { fx } from './feedback'

type Mode = 'guess' | 'daily' | 'mix' | 'quiz'

interface GameState {
  color: string
  guesses: string[]
  gameActive: boolean
  won: boolean
  feedback: string
  showHint: boolean
  challenge?: Challenge // a friend's challenge, played on the friend's level
  focus?: ChannelKey // practice round: only this channel is hidden
}

const ARROWS = { up: '⬆', down: '⬇', exact: '✓' }

function newRound(level: Level, extra: Partial<GameState> = {}): GameState {
  return {
    color: generateColorForLevel(getLevel(level)),
    guesses: [],
    gameActive: true,
    won: false,
    feedback: '',
    showHint: false,
    ...extra,
  }
}

async function shareOrCopy(text: string): Promise<string> {
  try {
    if (navigator.share) {
      await navigator.share({ text })
      return ''
    }
    await navigator.clipboard.writeText(text)
    return 'Link copied! Send it to a friend.'
  } catch (e) {
    return (e as Error).name === 'AbortError' ? '' : 'Could not share from this browser.'
  }
}

export default function App() {
  const { unlock, bump, record, toast, unlocked } = useProgress()
  const [levelId, setLevelId] = usePersistedState<Level>('level', 'basics')
  const [score, setScore] = usePersistedState('score', 0)
  const [bestScore, setBestScore] = usePersistedState('bestScore', 0)
  const [gameState, setGameState] = useState<GameState>(() => newRound(levelId))
  const [showLesson, setShowLesson] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [tutorialDone, setTutorialDone] = usePersistedState('tutorialDone', false)
  const [showTutorial, setShowTutorial] = useState(!tutorialDone)
  const [mode, setMode] = useState<Mode>('guess')
  const [shareStatus, setShareStatus] = useState('')
  const overlayOpen = showTutorial || showProfile
  const { code, addDigit, backspace, clear, submit } = useHexEntry(
    mode === 'guess' && gameState.gameActive && !overlayOpen,
    handleGuess
  )

  const practice = gameState.focus !== undefined
  const level = getLevel(gameState.challenge?.level ?? levelId)
  const lastGuess = gameState.guesses[gameState.guesses.length - 1]
  // Points for solving on the next guess; partial credit is a share of this, so finishing always pays more
  function winPoints(guessCount: number) {
    return practice ? 0 : Math.round(Math.max(100 - guessCount * 10, 10) * level.multiplier)
  }
  const bestAccuracy = Math.max(0, ...gameState.guesses.map(g => matchAccuracy(g, gameState.color)))
  const partial = {
    pct: Math.round(bestAccuracy * 100),
    points: partialCreditPoints(bestAccuracy, winPoints(gameState.guesses.length + 1)),
  }
  // Practice reveals every pair except the one being practised
  const hint = practice
    ? '#' + CHANNELS.map((ch, i) => (ch.key === gameState.focus ? '••' : gameState.color.slice(1 + i * 2, 3 + i * 2))).join('')
    : level.hintDigits > 0
      ? gameState.color.slice(0, 1 + level.hintDigits).padEnd(7, '•')
      : ''

  function addPoints(points: number) {
    if (points <= 0) return
    const newScore = score + points
    setScore(newScore)
    setBestScore(b => Math.max(b, newScore))
  }

  function handleGuess(code: string) {
    const guess = '#' + code
    const newGuesses = [...gameState.guesses, guess]
    record(guess, gameState.color)

    if (guess !== gameState.color) {
      fx.wrong()
      const pct = Math.round(matchAccuracy(guess, gameState.color) * 100)
      setGameState(prev => ({ ...prev, guesses: newGuesses, feedback: `${hotColdVerdict(guess, prev.color)} · ${pct}% match` }))
      return
    }

    fx.correct()
    const points = winPoints(newGuesses.length)
    addPoints(points)
    let feedback = practice ? `🎯 Practice solved in ${newGuesses.length}!` : `🎉 Correct! +${points} points`
    const ch = gameState.challenge
    if (ch) {
      const n = newGuesses.length
      if (n < ch.guesses) {
        feedback = `⚔️ You beat it: ${n} vs ${ch.guesses} guesses! +${points}`
        unlock('challenge_win')
      } else if (n === ch.guesses) feedback = `⚔️ A tie: ${n} guesses each. +${points}`
      else feedback = `⚔️ They win this one: ${ch.guesses} vs your ${n}. +${points}`
    }
    setGameState(prev => ({ ...prev, gameActive: false, won: true, feedback, guesses: newGuesses }))

    unlock('first_solve')
    if (newGuesses.length === 1 && !practice) unlock('one_guess')
    if (level.id === 'expert' && !practice) unlock('expert')
    if (level.id === 'basics' && !practice && bump('basicsSolves') >= 10) unlock('basics10')
  }

  function bankPartialCredit() {
    const earned = partial.points
    addPoints(earned)
    if (earned > 0 && partial.pct >= 95) unlock('bank95')
    setGameState(prev => ({
      ...prev,
      gameActive: false,
      won: false,
      feedback:
        earned > 0
          ? `🎯 Banked +${earned} points for a ${partial.pct}% match`
          : practice
            ? '👀 Answer revealed.'
            : '👀 Answer revealed. Get above 50% match to earn partial credit.',
    }))
    clear()
  }

  async function challengeFriend() {
    const n = gameState.guesses.length
    const url = challengeUrl(location.origin + location.pathname, { color: gameState.color, guesses: n, level: level.id })
    setShareStatus(
      await shareOrCopy(
        `I solved this HexCode color in ${n} ${n === 1 ? 'guess' : 'guesses'} on ${level.name}. Can you beat me? 🎨\n${url}`
      )
    )
  }

  function startChallenge(c: Challenge) {
    setMode('guess')
    setShareStatus('')
    setGameState(newRound(c.level, { color: c.color, challenge: c }))
    clear()
  }

  function startPractice(focus: ChannelKey) {
    setShowProfile(false)
    setMode('guess')
    setShareStatus('')
    setGameState(newRound(levelId, { focus, showHint: true }))
    clear()
  }

  // Open a friend's challenge from the link (#c=...), then tidy the address bar
  useEffect(() => {
    function fromHash() {
      const c = readChallengeFromHash(location.hash)
      if (!c) return
      startChallenge(c)
      history.replaceState(null, '', location.pathname + location.search)
    }
    fromHash()
    window.addEventListener('hashchange', fromHash)
    return () => window.removeEventListener('hashchange', fromHash)
  }, [])

  function closeTutorial(startPlaying: boolean) {
    setShowTutorial(false)
    setTutorialDone(true)
    if (!startPlaying) return
    unlock('tutorial')
    setMode('guess')
    if (levelId !== 'basics') {
      setLevelId('basics')
      resetGame('basics')
    }
  }

  function nextRound() {
    setGameState(newRound(levelId))
    setShareStatus('')
    clear()
  }

  function resetGame(newLevel: Level = levelId) {
    setScore(0)
    setGameState(newRound(newLevel))
    setShareStatus('')
    clear()
  }

  // The band under the target shows your typed code once complete, otherwise your last guess
  const bandColor = code.length === 6 ? '#' + code : gameState.gameActive ? lastGuess : undefined
  const bandLabel = code.length === 6 ? 'your code' : 'last guess'
  const achievementCount = Object.keys(unlocked).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white px-4 pb-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-center gap-1.5 pt-3 pb-3">
          <h1 className="text-2xl font-bold mr-auto">HexCode</h1>
          <button
            onClick={() => setShowProfile(true)}
            className="px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition"
            aria-label="Progress and settings"
            title="Progress and settings"
          >
            🏆 {achievementCount}
          </button>
          <button
            onClick={() => setShowTutorial(true)}
            className="px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition"
            aria-label="Tutorial"
            title="Tutorial"
          >
            ▶<span className="hidden sm:inline"> Tutorial</span>
          </button>
          <button
            onClick={() => setShowLesson(s => !s)}
            className="px-2.5 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm font-semibold transition"
          >
            {showLesson ? '📕 Hide' : '📘 Learn'}
          </button>
        </div>
        {showLesson && <HexLesson />}
        {showTutorial && <Tutorial onClose={closeTutorial} />}
        {showProfile && <ProfilePanel onClose={() => setShowProfile(false)} onPractice={startPractice} />}
        {toast && (
          <div
            className="fixed top-3 inset-x-0 z-[60] flex justify-center px-4 pointer-events-none"
            role="status"
            aria-live="polite"
          >
            <div className="px-4 py-2.5 bg-yellow-500 text-gray-900 rounded-xl shadow-lg font-semibold text-sm">
              🏆 Unlocked: {toast.icon} {toast.name}
            </div>
          </div>
        )}

        {/* Mode Tabs */}
        <div className="mb-3 grid grid-cols-4 gap-1 p-1 bg-gray-800 rounded-lg">
          {([['guess', '🎮', 'Guess'], ['daily', '📅', 'Daily'], ['mix', '🎨', 'Mix it'], ['quiz', '🧠', 'Quiz']] as const).map(([m, icon, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-1 py-1.5 rounded-md text-sm font-semibold transition leading-tight ${
                mode === m ? 'bg-gray-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <span className="mr-1">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {mode === 'daily' && <DailyChallenge paused={overlayOpen} />}
        {mode === 'mix' && <MixPractice />}
        {mode === 'quiz' && <ColorQuiz />}
        {mode === 'guess' && (
          <div className="space-y-2.5">
            {/* Level Selector, or a banner during a friend's challenge or practice round */}
            {gameState.challenge || practice ? (
              <div className="flex items-center gap-2 py-2 px-3 bg-blue-900/50 border border-blue-700 rounded-lg text-sm">
                <span className="flex-1">
                  {gameState.challenge ? (
                    <>
                      ⚔️ <strong>Friend's challenge</strong> · beat {gameState.challenge.guesses}{' '}
                      {gameState.challenge.guesses === 1 ? 'guess' : 'guesses'} on {level.name}
                    </>
                  ) : (
                    <>
                      🎯 <strong>Practice {CHANNELS.find(c => c.key === gameState.focus)!.name}</strong> · the other
                      pairs are in the hint · no points
                    </>
                  )}
                </span>
                <button onClick={nextRound} className="text-gray-300 hover:text-white" aria-label="Leave">
                  ✕
                </button>
              </div>
            ) : (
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
            )}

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
                  onBackspace={backspace}
                  onClear={clear}
                  onSubmit={submit}
                />
                {gameState.guesses.length > 0 && (
                  <button
                    onClick={bankPartialCredit}
                    className="w-full py-1 text-sm text-gray-400 hover:text-white transition"
                  >
                    {partial.points > 0
                      ? `Stop here: take ${partial.points} pts for your ${partial.pct}% match`
                      : 'Stuck? Reveal the answer'}
                  </button>
                )}
              </>
            ) : (
              <>
                <RoundSummary target={gameState.color} won={gameState.won} />
                {gameState.won && !practice && (
                  <button
                    onClick={challengeFriend}
                    className="w-full px-4 py-2.5 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition"
                  >
                    ⚔️ Challenge a friend to beat {gameState.guesses.length}
                  </button>
                )}
                {shareStatus && <p className="text-sm text-center text-gray-300">{shareStatus}</p>}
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
                        <span className="text-xs text-gray-400">
                          {Math.round(matchAccuracy(guess, gameState.color) * 100)}%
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
