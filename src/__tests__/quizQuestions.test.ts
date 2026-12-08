import { describe, expect, it } from 'vitest'
import { CSS_COLORS, makeQuestion } from '../quizQuestions'
import { hexToRgb } from '../hexUtils'

const HEX = /^#[0-9A-F]{6}$/

describe('quiz questions', () => {
  for (const kind of ['read', 'names', 'math'] as const) {
    it(`${kind}: always 4 distinct valid options including the answer`, () => {
      for (let i = 0; i < 400; i++) {
        const q = makeQuestion(kind)
        expect(q.options).toHaveLength(4)
        expect(new Set(q.options).size).toBe(4)
        expect(q.options).toContain(q.answer)
        for (const o of q.options) expect(o).toMatch(HEX)
      }
    })
  }

  it('math answers are actually right', () => {
    for (let i = 0; i < 400; i++) {
      const q = makeQuestion('math')
      const a = hexToRgb(q.answer)
      if (q.prompt.startsWith('What is the opposite')) {
        const c = hexToRgb(q.code!)
        expect([a.r + c.r, a.g + c.g, a.b + c.b]).toEqual([255, 255, 255])
      } else if (q.prompt.startsWith('Which code is the same color, one step lighter')) {
        const c = hexToRgb(q.code!)
        expect([a.r - c.r, a.g - c.g, a.b - c.b]).toEqual([0x33, 0x33, 0x33])
      } else if (q.prompt.startsWith('What is halfway')) {
        const [x, y] = q.prompt.match(/#[0-9A-F]{6}/g)!.map(hexToRgb)
        expect(a).toEqual({ r: (x.r + y.r) / 2, g: (x.g + y.g) / 2, b: (x.b + y.b) / 2 })
      } else if (q.prompt.startsWith('Which code is a shade of gray')) {
        expect(a.r === a.g && a.g === a.b).toBe(true)
        // ...and it is the only gray option
        expect(q.options.filter(o => /^#(..)\1\1$/.test(o))).toEqual([q.answer])
      } else {
        throw new Error('unknown math question: ' + q.prompt)
      }
    }
  })

  it('CSS names map to their real codes', () => {
    const named = Object.fromEntries(CSS_COLORS)
    expect(named.tomato).toBe('#FF6347')
    expect(named.gold).toBe('#FFD700')
    expect(named.teal).toBe('#008080')
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion('names')
      expect(named[q.cssName!]).toBe(q.answer)
    }
  })
})
