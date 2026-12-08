import { LEVELS, Level } from './hexUtils'

// A friend challenge travels entirely in the link: no server needed.
// The color is XOR-scrambled so the answer isn't readable in the URL at a glance.
const SCRAMBLE = 0x5a3c96

export interface Challenge {
  color: string // '#RRGGBB'
  guesses: number // how many guesses the sender needed
  level: Level
}

export function encodeChallenge(c: Challenge): string {
  const n = parseInt(c.color.slice(1), 16) ^ SCRAMBLE
  const lv = Math.max(0, LEVELS.findIndex(l => l.id === c.level))
  return `${n.toString(36)}-${c.guesses}-${lv}`
}

export function decodeChallenge(s: string): Challenge | null {
  const m = /^([0-9a-z]{1,6})-(\d{1,2})-([0-3])$/.exec(s)
  if (!m) return null
  const n = parseInt(m[1], 36) ^ SCRAMBLE
  const guesses = Number(m[2])
  if (n < 0 || n > 0xffffff || guesses < 1) return null
  return { color: '#' + n.toString(16).padStart(6, '0').toUpperCase(), guesses, level: LEVELS[Number(m[3])].id }
}

export function challengeUrl(base: string, c: Challenge): string {
  return `${base}#c=${encodeChallenge(c)}`
}

export function readChallengeFromHash(hash: string): Challenge | null {
  const m = /[#&]c=([^&]+)/.exec(hash)
  return m ? decodeChallenge(m[1]) : null
}
