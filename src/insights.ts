import { CHANNELS, ChannelKey, hexToRgb } from './hexUtils'

// Running tally of how each channel goes wrong, to find the player's weak spot
export interface ChannelTally {
  high: number // guessed too high
  low: number // guessed too low
  exact: number
}

export type Insights = Record<ChannelKey, ChannelTally>

export const EMPTY_INSIGHTS: Insights = {
  r: { high: 0, low: 0, exact: 0 },
  g: { high: 0, low: 0, exact: 0 },
  b: { high: 0, low: 0, exact: 0 },
}

const MIN_SAMPLES = 8 // per channel, before we claim anything

export function recordGuess(insights: Insights, guess: string, target: string): Insights {
  const g = hexToRgb(guess)
  const t = hexToRgb(target)
  const next = { ...insights }
  for (const { key } of CHANNELS) {
    const tally = { ...next[key] }
    if (g[key] === t[key]) tally.exact++
    else if (g[key] > t[key]) tally.high++
    else tally.low++
    next[key] = tally
  }
  return next
}

export interface WeakSpot {
  channel: ChannelKey
  message: string
}

export function weakSpot(insights: Insights): WeakSpot | null {
  const stats = CHANNELS.map(ch => {
    const t = insights[ch.key]
    const total = t.high + t.low + t.exact
    const misses = t.high + t.low
    return { ch, t, total, misses, exactRate: total ? t.exact / total : 1 }
  })
  if (stats.some(s => s.total < MIN_SAMPLES)) return null

  // Weakest = lowest exact rate; ties go to the channel with more misses
  const worst = stats.reduce((a, b) =>
    b.exactRate < a.exactRate || (b.exactRate === a.exactRate && b.misses > a.misses) ? b : a
  )
  if (worst.misses === 0) return null

  const bias = (worst.t.high - worst.t.low) / worst.misses
  if (worst.misses >= 5 && Math.abs(bias) >= 0.5) {
    return {
      channel: worst.ch.key,
      message: `You usually guess ${worst.ch.name} too ${bias > 0 ? 'high' : 'low'}.`,
    }
  }
  return {
    channel: worst.ch.key,
    message: `${worst.ch.name} is your trickiest channel: you get it exact ${Math.round(worst.exactRate * 100)}% of the time.`,
  }
}
