import { describe, expect, it } from 'vitest'
import { challengeUrl, decodeChallenge, encodeChallenge, readChallengeFromHash } from '../challenge'
import { generateRandomColor } from '../hexUtils'

describe('challenge links', () => {
  it('round-trips any color, guess count and level', () => {
    const levels = ['basics', 'websafe', 'full', 'expert'] as const
    for (let i = 0; i < 500; i++) {
      const c = { color: generateRandomColor(), guesses: 1 + (i % 20), level: levels[i % 4] }
      expect(decodeChallenge(encodeChallenge(c))).toEqual(c)
    }
    for (const color of ['#000000', '#FFFFFF']) {
      expect(decodeChallenge(encodeChallenge({ color, guesses: 1, level: 'full' }))?.color).toBe(color)
    }
  })

  it('does not show the color in the link', () => {
    const url = challengeUrl('https://x.test/Hexcode/', { color: '#CC00CC', guesses: 3, level: 'full' })
    expect(url.toUpperCase()).not.toContain('CC00CC')
    expect(url.startsWith('https://x.test/Hexcode/#c=')).toBe(true)
  })

  it('reads the challenge back from a hash', () => {
    const c = { color: '#FF8000', guesses: 2, level: 'basics' as const }
    expect(readChallengeFromHash('#c=' + encodeChallenge(c))).toEqual(c)
    expect(readChallengeFromHash('')).toBeNull()
    expect(readChallengeFromHash('#other=1')).toBeNull()
  })

  it('rejects broken or tampered links', () => {
    for (const bad of ['', 'zzzzzzz-3-1', 'abc-0-1', 'abc-3-9', 'abc', '<script>-1-1']) {
      expect(decodeChallenge(bad)).toBeNull()
    }
  })
})
