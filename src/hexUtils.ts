export type ChannelKey = 'r' | 'g' | 'b'
export type Level = 'basics' | 'websafe' | 'full' | 'expert'

export interface LevelInfo {
  id: Level
  name: string
  blurb: string
  values: number[] | null // allowed values per channel; null = any 0–255
  coaching: boolean // per-channel feedback after each guess
  showOffBy: boolean // show exact distance per channel
  hintDigits: number // digits revealed by the hint (0 = no hint)
  multiplier: number // score multiplier
}

// Levels build up: a few pair values first, then more, then everything
export const LEVELS: LevelInfo[] = [
  {
    id: 'basics', name: 'Basics', blurb: 'Pairs are only 00, 80 or FF · 27 colors',
    values: [0x00, 0x80, 0xff], coaching: true, showOffBy: true, hintDigits: 2, multiplier: 0.5,
  },
  {
    id: 'websafe', name: 'Web-safe', blurb: 'Pairs are 00, 33, 66, 99, CC or FF · 216 colors',
    values: [0x00, 0x33, 0x66, 0x99, 0xcc, 0xff], coaching: true, showOffBy: true, hintDigits: 2, multiplier: 0.75,
  },
  {
    id: 'full', name: 'Full', blurb: 'Any of 16.7 million colors, with coaching',
    values: null, coaching: true, showOffBy: false, hintDigits: 1, multiplier: 1,
  },
  {
    id: 'expert', name: 'Expert', blurb: 'Any color · hot/cold only · no hints · 1.5× points',
    values: null, coaching: false, showOffBy: false, hintDigits: 0, multiplier: 1.5,
  },
]

export function getLevel(id: Level): LevelInfo {
  return LEVELS.find(l => l.id === id) ?? LEVELS[0]
}

export function generateColorForLevel(level: LevelInfo): string {
  if (!level.values) return generateRandomColor()
  const values = level.values
  const pick = () => values[Math.floor(Math.random() * values.length)].toString(16).padStart(2, '0')
  return ('#' + pick() + pick() + pick()).toUpperCase()
}

// Digits that can come next at this position, given the level's allowed pair values.
// Returns null when every digit is possible.
export function allowedNextDigits(level: LevelInfo, typed: string): Set<string> | null {
  if (!level.values || typed.length >= 6) return null
  const pairs = level.values.map(v => v.toString(16).padStart(2, '0').toUpperCase())
  if (typed.length % 2 === 0) return new Set(pairs.map(p => p[0]))
  const first = typed[typed.length - 1]
  return new Set(pairs.filter(p => p[0] === first).map(p => p[1]))
}

export interface Rgb {
  r: number
  g: number
  b: number
}

export const CHANNELS: { key: ChannelKey; name: string; text: string; bar: string }[] = [
  { key: 'r', name: 'Red', text: 'text-red-400', bar: 'bg-red-500' },
  { key: 'g', name: 'Green', text: 'text-green-400', bar: 'bg-green-500' },
  { key: 'b', name: 'Blue', text: 'text-blue-400', bar: 'bg-blue-500' },
]

export const HEX_DIGITS = '0123456789ABCDEF'

export function generateRandomColor(): string {
  return '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0').toUpperCase()
}

export function hexToRgb(hex: string): Rgb {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return {
    r: parseInt(result?.[1] || '0', 16),
    g: parseInt(result?.[2] || '0', 16),
    b: parseInt(result?.[3] || '0', 16),
  }
}

export function colorDistance(hex1: string, hex2: string): number {
  const a = hexToRgb(hex1)
  const b = hexToRgb(hex2)
  return Math.sqrt((a.r - b.r) ** 2 + (a.g - b.g) ** 2 + (a.b - b.b) ** 2)
}

// Splits "#RRGGBB" (or a partial code) into its red, green and blue pairs
export function splitPairs(hex: string): Record<ChannelKey, string> {
  const digits = hex.replace(/#/g, '')
  return { r: digits.slice(0, 2), g: digits.slice(2, 4), b: digits.slice(4, 6) }
}

// "E3" -> { hi: 14, lo: 3, value: 227 }
export function pairParts(pair: string) {
  const hi = parseInt(pair[0], 16)
  const lo = parseInt(pair[1], 16)
  return { hi, lo, value: hi * 16 + lo }
}

export function describeAmount(value: number): string {
  if (value === 0) return 'none'
  if (value < 64) return 'a little'
  if (value < 128) return 'some'
  if (value < 200) return 'a lot'
  if (value < 255) return 'almost full'
  return 'full'
}

export function describeColor({ r, g, b }: Rgb): string {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const lightness = (max + min) / 2 / 255

  if (max - min < 24) {
    if (lightness < 0.12) return 'black'
    if (lightness > 0.9) return 'white'
    return lightness < 0.5 ? 'dark gray' : 'light gray'
  }

  const d = max - min
  let hue: number
  if (max === r) hue = ((g - b) / d) % 6
  else if (max === g) hue = (b - r) / d + 2
  else hue = (r - g) / d + 4
  hue *= 60
  if (hue < 0) hue += 360

  let name: string
  if (hue < 15) name = 'red'
  else if (hue < 45) name = 'orange'
  else if (hue < 70) name = 'yellow'
  else if (hue < 160) name = 'green'
  else if (hue < 200) name = 'cyan'
  else if (hue < 255) name = 'blue'
  else if (hue < 290) name = 'purple'
  else if (hue < 335) name = 'pink'
  else name = 'red'

  if (lightness < 0.3) return 'dark ' + name
  if (lightness > 0.75) return 'light ' + name
  return name
}

const MAX_DISTANCE = Math.sqrt(3 * 255 ** 2) // black to white

// How close a guess is, from 0 (opposite corner of the color cube) to 1 (exact)
export function matchAccuracy(guess: string, target: string): number {
  return 1 - colorDistance(guess, target) / MAX_DISTANCE
}

// Banked points for stopping early: up to 60% of what solving on the next guess would pay,
// curved so only genuinely close guesses earn much. Nothing at or below a 50% match.
export function partialCreditPoints(bestAccuracy: number, nextWinPoints: number): number {
  if (bestAccuracy <= 0.5) return 0
  return Math.round(nextWinPoints * 0.6 * ((bestAccuracy - 0.5) / 0.5) ** 2)
}

// "#FF8800" -> "#F80" when every pair is a doubled digit, otherwise null
export function shortForm(hex: string): string | null {
  const d = hex.replace('#', '').toUpperCase()
  if (d.length !== 6 || d[0] !== d[1] || d[2] !== d[3] || d[4] !== d[5]) return null
  return '#' + d[0] + d[2] + d[4]
}

// "F80" -> "FF8800"
export function expandShort(digits: string): string {
  return digits.split('').map(d => d + d).join('').toUpperCase()
}

export function hotColdVerdict(guess: string, target: string): string {
  const distance = colorDistance(guess, target)
  if (distance < 50) return '🔥 Very close!'
  if (distance < 100) return '🌡️ Getting closer'
  if (distance < 150) return '❄️ Far away'
  return '🧊 Very far'
}

export type Direction = 'up' | 'down' | 'exact'

export function compareChannel(guess: number, target: number) {
  const diff = target - guess
  const abs = Math.abs(diff)
  const direction: Direction = diff === 0 ? 'exact' : diff > 0 ? 'up' : 'down'
  let closeness = ''
  if (abs === 0) closeness = 'exact'
  else if (abs <= 16) closeness = 'very close'
  else if (abs <= 48) closeness = 'close'
  else if (abs <= 96) closeness = 'off'
  else closeness = 'way off'
  return { diff, abs, direction, closeness }
}
