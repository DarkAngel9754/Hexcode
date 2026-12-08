import { CHANNELS, getLevel, hexToRgb } from './hexUtils'

export const DAILY_MAX_GUESSES = 6
const FIRST_DAY = '2026-12-08' // Daily #1

// Local calendar date as YYYY-MM-DD: everyone gets a new color at their own midnight, like Wordle
export function dateKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function previousDateKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return dateKey(new Date(y, m - 1, d - 1))
}

export function dailyNumber(key: string): number {
  const toUtc = (k: string) => {
    const [y, m, d] = k.split('-').map(Number)
    return Date.UTC(y, m - 1, d)
  }
  return Math.round((toUtc(key) - toUtc(FIRST_DAY)) / 86_400_000) + 1
}

// FNV-1a string hash -> seed, then mulberry32: a tiny PRNG that gives the same sequence for the same seed
function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The daily color uses the Web-safe palette: 216 colors, so it's solvable in 6 guesses with coaching
export const DAILY_LEVEL = getLevel('websafe')

export function dailyColor(key: string): string {
  const random = mulberry32(hashString('hexcode-daily:' + key))
  const values = DAILY_LEVEL.values!
  const pick = () => values[Math.floor(random() * values.length)].toString(16).padStart(2, '0')
  return ('#' + pick() + pick() + pick()).toUpperCase()
}

// 🟩 exact · 🟨 one web-safe step away (0x33) · ⬛ further.
// High contrast swaps to 🟧/🟦 (like Wordle's), which don't rely on telling green from yellow.
export function guessSquares(guess: string, target: string, highContrast = false): string {
  const [exact, close] = highContrast ? ['🟧', '🟦'] : ['🟩', '🟨']
  const g = hexToRgb(guess)
  const t = hexToRgb(target)
  return CHANNELS.map(ch => {
    const diff = Math.abs(g[ch.key] - t[ch.key])
    return diff === 0 ? exact : diff <= 0x33 ? close : '⬛'
  }).join('')
}

export function shareText(
  key: string,
  guesses: string[],
  target: string,
  won: boolean,
  url: string,
  highContrast = false
): string {
  const score = won ? `${guesses.length}/${DAILY_MAX_GUESSES}` : `X/${DAILY_MAX_GUESSES}`
  const rows = guesses.map(g => guessSquares(g, target, highContrast)).join('\n')
  return `HexCode Daily #${dailyNumber(key)} ${score}\n${rows}\n${url}`
}

export interface DailyStats {
  played: number
  wins: number
  streak: number
  maxStreak: number
  lastWinDate: string | null
  lastPlayedDate: string | null
  distribution: number[] // wins by number of guesses, index 0 = 1 guess
}

export const EMPTY_STATS: DailyStats = {
  played: 0,
  wins: 0,
  streak: 0,
  maxStreak: 0,
  lastWinDate: null,
  lastPlayedDate: null,
  distribution: Array(DAILY_MAX_GUESSES).fill(0),
}

export function recordResult(stats: DailyStats, key: string, won: boolean, guessCount: number): DailyStats {
  if (stats.lastPlayedDate === key) return stats // never count the same day twice
  const streak = won ? (stats.lastWinDate === previousDateKey(key) ? stats.streak + 1 : 1) : 0
  const distribution = [...stats.distribution]
  if (won) distribution[guessCount - 1]++
  return {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    streak,
    maxStreak: Math.max(stats.maxStreak, streak),
    lastWinDate: won ? key : stats.lastWinDate,
    lastPlayedDate: key,
    distribution,
  }
}
