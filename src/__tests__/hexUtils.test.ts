import { describe, expect, it } from 'vitest'
import {
  allowedNextDigits,
  describeColor,
  expandShort,
  generateColorForLevel,
  getLevel,
  hexToRgb,
  matchAccuracy,
  pairParts,
  partialCreditPoints,
  shortForm,
} from '../hexUtils'

describe('reading codes', () => {
  it('splits a pair into digits and value', () => {
    expect(pairParts('E3')).toEqual({ hi: 14, lo: 3, value: 227 })
    expect(pairParts('FF').value).toBe(255)
    expect(pairParts('00').value).toBe(0)
  })

  it('converts hex to rgb with or without #', () => {
    expect(hexToRgb('#FF8000')).toEqual({ r: 255, g: 128, b: 0 })
    expect(hexToRgb('336699')).toEqual({ r: 51, g: 102, b: 153 })
  })

  it('names colors', () => {
    expect(describeColor(hexToRgb('#FFFF00'))).toBe('yellow')
    expect(describeColor(hexToRgb('#000000'))).toBe('black')
    expect(describeColor(hexToRgb('#FFFFFF'))).toBe('white')
    expect(describeColor(hexToRgb('#FF8000'))).toBe('orange')
  })
})

describe('short codes', () => {
  it('shortens only when every pair is a doubled digit', () => {
    expect(shortForm('#FF8800')).toBe('#F80')
    expect(shortForm('#cc00cc')).toBe('#C0C')
    expect(shortForm('#3A7FC2')).toBeNull()
    expect(shortForm('#FF8801')).toBeNull()
  })

  it('expands short codes', () => {
    expect(expandShort('F80')).toBe('FF8800')
    expect(expandShort('0af')).toBe('00AAFF')
  })
})

describe('levels', () => {
  it('only generates colors from the level palette', () => {
    for (const id of ['basics', 'websafe'] as const) {
      const allowed = getLevel(id).values!
      for (let i = 0; i < 300; i++) {
        const rgb = hexToRgb(generateColorForLevel(getLevel(id)))
        expect(allowed).toContain(rgb.r)
        expect(allowed).toContain(rgb.g)
        expect(allowed).toContain(rgb.b)
      }
    }
  })

  it('knows which digits can come next on Basics', () => {
    const basics = getLevel('basics')
    expect([...allowedNextDigits(basics, '')!].sort()).toEqual(['0', '8', 'F'])
    expect([...allowedNextDigits(basics, '8')!]).toEqual(['0'])
    expect([...allowedNextDigits(basics, 'F')!]).toEqual(['F'])
    expect(allowedNextDigits(getLevel('full'), '')).toBeNull()
  })
})

describe('partial credit', () => {
  it('scores match accuracy from 0 to 1', () => {
    expect(matchAccuracy('#123456', '#123456')).toBe(1)
    expect(matchAccuracy('#000000', '#FFFFFF')).toBeCloseTo(0)
  })

  it('pays nothing at or below a 50% match', () => {
    expect(partialCreditPoints(0.5, 90)).toBe(0)
    expect(partialCreditPoints(0.3, 90)).toBe(0)
  })

  it('matches the example shown to players', () => {
    // 71% match on Basics after one guess: next win would pay (100 - 20) × 0.5 = 40
    expect(partialCreditPoints(0.71, 40)).toBe(4)
  })

  it('always pays less than solving', () => {
    for (const acc of [0.6, 0.8, 0.95, 0.999]) {
      for (const win of [10, 40, 90, 135]) {
        expect(partialCreditPoints(acc, win)).toBeLessThan(win)
      }
    }
  })
})
