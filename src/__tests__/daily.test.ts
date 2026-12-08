import { describe, expect, it } from 'vitest'
import {
  EMPTY_STATS,
  dailyColor,
  dailyNumber,
  dateKey,
  guessSquares,
  previousDateKey,
  recordResult,
  shareText,
} from '../daily'

describe('daily color', () => {
  // These are live: every player saw these colors. If this test fails, the daily
  // algorithm changed and everyone's colors (and streak history) would silently shift.
  it('keeps the published colors stable', () => {
    expect(['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12'].map(dailyColor)).toEqual([
      '#CC00CC',
      '#00FF00',
      '#FF6600',
      '#003333',
      '#990033',
    ])
  })

  it('only uses web-safe colors', () => {
    for (let i = 0; i < 730; i++) {
      expect(dailyColor(dateKey(new Date(2026, 11, 8 + i)))).toMatch(/^#(00|33|66|99|CC|FF){3}$/)
    }
  })
})

describe('dates', () => {
  it('numbers days from launch', () => {
    expect(dailyNumber('2026-12-08')).toBe(1)
    expect(dailyNumber('2026-12-09')).toBe(2)
    expect(dailyNumber('2027-01-01')).toBe(25)
  })

  it('finds the previous day across month and year ends', () => {
    expect(previousDateKey('2027-01-01')).toBe('2026-12-31')
    expect(previousDateKey('2027-03-01')).toBe('2027-02-28')
    expect(previousDateKey('2028-03-01')).toBe('2028-02-29')
  })
})

describe('stats', () => {
  it('grows a streak on consecutive wins and ignores replays', () => {
    let s = recordResult(EMPTY_STATS, '2026-12-08', true, 3)
    s = recordResult(s, '2026-12-08', true, 1) // same day again: ignored
    s = recordResult(s, '2026-12-09', true, 4)
    expect(s).toMatchObject({ played: 2, wins: 2, streak: 2, maxStreak: 2 })
    expect(s.distribution).toEqual([0, 0, 1, 1, 0, 0])
  })

  it('restarts the streak after a missed day and zeroes it after a loss', () => {
    let s = recordResult(EMPTY_STATS, '2026-12-08', true, 2)
    s = recordResult(s, '2026-12-09', true, 2)
    s = recordResult(s, '2026-12-11', true, 2)
    expect(s.streak).toBe(1)
    expect(s.maxStreak).toBe(2)
    s = recordResult(s, '2026-12-12', false, 6)
    expect(s).toMatchObject({ streak: 0, wins: 3, played: 4 })
  })
})

describe('sharing', () => {
  it('builds the emoji grid', () => {
    expect(shareText('2026-12-08', ['#000000', '#33CC66', '#339966'], '#339966', true, 'https://x.test/')).toBe(
      'HexCode Daily #1 3/6\n🟨⬛⬛\n🟩🟨🟩\n🟩🟩🟩\nhttps://x.test/'
    )
  })

  it('marks a loss with X', () => {
    expect(shareText('2026-12-08', Array(6).fill('#000000'), '#FFFFFF', false, 'u')).toMatch(/^HexCode Daily #1 X\/6/)
  })

  it('has a high-contrast variant', () => {
    expect(guessSquares('#336699', '#339966', true)).toBe('🟧🟦🟦')
  })
})
