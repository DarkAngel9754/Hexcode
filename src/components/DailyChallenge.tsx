import { useEffect, useState } from 'react'
import { CHANNELS, allowedNextDigits, describeColor, hexToRgb, hotColdVerdict } from '../hexUtils'
import {
  DAILY_LEVEL,
  DAILY_MAX_GUESSES,
  DailyStats,
  EMPTY_STATS,
  dailyColor,
  dailyNumber,
  dateKey,
  guessSquares,
  recordResult,
  shareText,
} from '../daily'
import { usePersistedState } from '../usePersistedState'
import { useHexEntry } from '../useHexEntry'
import { useProgress } from '../progress'
import { fx } from '../feedback'
import HexDecoder from './HexDecoder'
import HexKeypad from './HexKeypad'
import ChannelFeedback from './ChannelFeedback'
import RoundSummary from './RoundSummary'

interface SavedDay {
  date: string
  guesses: string[]
}

function untilMidnight(): string {
  const now = new Date()
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  const s = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000))
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`
}

// Same color for everyone each day, 6 guesses, shareable emoji result
export default function DailyChallenge({ paused = false }: { paused?: boolean }) {
  const [today, setToday] = useState(dateKey)
  const [saved, setSaved] = usePersistedState<SavedDay>('daily.current', { date: today, guesses: [] })
  const [stats, setStats] = usePersistedState<DailyStats>('daily.stats', EMPTY_STATS)
  const [countdown, setCountdown] = useState(untilMidnight)
  const [shareStatus, setShareStatus] = useState('')
  const { record, unlock, settings } = useProgress()

  const target = dailyColor(today)
  const guesses = saved.date === today ? saved.guesses : [] // a saved game from an earlier day doesn't count
  const lastGuess = guesses[guesses.length - 1]
  const won = lastGuess === target
  const finished = won || guesses.length >= DAILY_MAX_GUESSES

  const { code, addDigit, backspace, clear, submit } = useHexEntry(!finished && !paused, handleGuess)

  function handleGuess(entered: string) {
    const guess = '#' + entered
    const next = [...guesses, guess]
    setSaved({ date: today, guesses: next })
    record(guess, target)
    const isWin = guess === target
    if (isWin) fx.correct()
    else fx.wrong()
    if (isWin || next.length >= DAILY_MAX_GUESSES) {
      const newStats = recordResult(stats, today, isWin, next.length)
      setStats(newStats)
      unlock('daily')
      if (newStats.streak >= 7) unlock('streak7')
    }
  }

  // Tick the countdown, and roll over to the new day's color at midnight
  useEffect(() => {
    const id = setInterval(() => {
      setCountdown(untilMidnight())
      const now = dateKey()
      if (now !== today) {
        setToday(now)
        clear()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [today, clear])

  async function share() {
    const url = location.origin + location.pathname
    const text = shareText(today, guesses, target, won, url, settings.highContrast)
    try {
      if (navigator.share) {
        await navigator.share({ text })
        return
      }
      await navigator.clipboard.writeText(text)
      setShareStatus('Copied! Paste it anywhere.')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setShareStatus('Could not share. Long-press the grid to copy it instead.')
    }
  }

  const bandColor = code.length === 6 ? '#' + code : !finished ? lastGuess : undefined
  const winRate = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0
  const maxBar = Math.max(1, ...stats.distribution)

  return (
    <div className="space-y-2.5">
      {/* Header */}
      <div className="flex items-baseline gap-2">
        <h2 className="font-bold text-lg">Daily #{dailyNumber(today)}</h2>
        <span className="text-sm text-gray-400">
          guess {Math.min(guesses.length + (finished ? 0 : 1), DAILY_MAX_GUESSES)}/{DAILY_MAX_GUESSES}
        </span>
        <span className="ml-auto text-sm text-orange-300" title="daily streak">
          🔥 {stats.streak}
        </span>
      </div>
      {guesses.length === 0 && (
        <p className="text-xs text-gray-400">
          Same color for everyone today. Pairs are 00, 33, 66, 99, CC or FF. You get 6 guesses.
        </p>
      )}

      {/* Target with your code / last guess band */}
      <div
        className={`relative rounded-xl overflow-hidden border-4 border-gray-700 shadow-lg transition-all ${
          lastGuess && !finished ? 'h-24 sm:h-36' : 'h-32 sm:h-44'
        }`}
      >
        <div className="absolute inset-0" style={{ backgroundColor: target }} />
        {bandColor && (
          <div
            className="absolute inset-x-0 bottom-0 h-1/3 border-t-2 border-gray-900/40 flex items-end justify-end p-1"
            style={{ backgroundColor: bandColor }}
          >
            <span className="text-[11px] bg-gray-900/70 rounded px-1.5 py-0.5">
              {code.length === 6 ? 'your code' : 'last guess'} · {describeColor(hexToRgb(bandColor))}
            </span>
          </div>
        )}
      </div>

      {!finished ? (
        <>
          {lastGuess && (
            <ChannelFeedback
              guess={lastGuess}
              target={target}
              showOffBy={false}
              headline={hotColdVerdict(lastGuess, target)}
            />
          )}
          <HexDecoder value={code} />
          <HexKeypad
            value={code}
            allowed={allowedNextDigits(DAILY_LEVEL, code)}
            onDigit={addDigit}
            onBackspace={backspace}
            onClear={clear}
            onSubmit={submit}
          />
        </>
      ) : (
        <>
          <div className="py-2 px-3 bg-gray-700 rounded-lg text-center font-semibold">
            {won
              ? `🎉 Solved in ${guesses.length}/${DAILY_MAX_GUESSES}!`
              : `Out of guesses. Today's color was ${target}.`}
          </div>
          <RoundSummary target={target} won={won} />
          <button
            onClick={share}
            className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 rounded-lg font-bold text-lg transition"
          >
            📤 Share result
          </button>
          {shareStatus && <p className="text-sm text-center text-gray-300">{shareStatus}</p>}
          <p className="text-center text-sm text-gray-400">
            Next color in <span className="font-mono text-white">{countdown}</span>
          </p>

          {/* Stats */}
          <div className="p-3 bg-gray-800 rounded-lg border border-gray-700">
            <div className="grid grid-cols-4 text-center mb-3">
              {[
                [stats.played, 'played'],
                [`${winRate}%`, 'won'],
                [stats.streak, 'streak'],
                [stats.maxStreak, 'best'],
              ].map(([value, label]) => (
                <div key={label}>
                  <div className="text-xl font-bold">{value}</div>
                  <div className="text-[11px] text-gray-400">{label}</div>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              {stats.distribution.map((count, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-gray-400">{i + 1}</span>
                  <div
                    className={`h-4 rounded-sm px-1 text-right ${
                      won && guesses.length === i + 1 ? 'bg-green-600' : 'bg-gray-600'
                    }`}
                    style={{ width: `${Math.max(8, (count / maxBar) * 100)}%` }}
                  >
                    {count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Board: every guess with its share squares */}
      {guesses.length > 0 && (
        <div className="space-y-1 pt-1">
          {guesses.map((g, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <div className="w-6 h-6 rounded border border-gray-500" style={{ backgroundColor: g }} />
              <span className="font-mono">
                #
                {CHANNELS.map((ch, j) => (
                  <span key={ch.key} className={ch.text}>
                    {g.slice(1 + j * 2, 3 + j * 2)}
                  </span>
                ))}
              </span>
              <span className="ml-auto tracking-wider">{guessSquares(g, target, settings.highContrast)}</span>
            </div>
          ))}
          <p className="text-[11px] text-gray-500 pt-1">
            {settings.highContrast ? '🟧 exact · 🟦' : '🟩 exact · 🟨'} one step off (33 in hex) · ⬛ further. Squares
            are Red, Green, Blue.
          </p>
        </div>
      )}
    </div>
  )
}
