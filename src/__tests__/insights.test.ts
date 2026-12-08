import { describe, expect, it } from 'vitest'
import { EMPTY_INSIGHTS, Insights, recordGuess, weakSpot } from '../insights'

function play(rounds: [guess: string, target: string][]): Insights {
  return rounds.reduce((ins, [g, t]) => recordGuess(ins, g, t), EMPTY_INSIGHTS)
}

describe('weak spots', () => {
  it('tallies each channel separately', () => {
    const ins = recordGuess(EMPTY_INSIGHTS, '#FF0080', '#80FF80')
    expect(ins.r).toEqual({ high: 1, low: 0, exact: 0 })
    expect(ins.g).toEqual({ high: 0, low: 1, exact: 0 })
    expect(ins.b).toEqual({ high: 0, low: 0, exact: 1 })
  })

  it('stays quiet until there is enough data', () => {
    expect(weakSpot(play(Array(7).fill(['#FF0000', '#000000'])))).toBeNull()
  })

  it('spots a consistent bias', () => {
    // Blue always guessed too high; red and green always right
    const spot = weakSpot(play(Array(10).fill(['#336699', '#336633'])))
    expect(spot).toEqual({ channel: 'b', message: 'You usually guess Blue too high.' })
  })

  it('falls back to the least accurate channel when there is no bias', () => {
    const rounds: [string, string][] = []
    for (let i = 0; i < 5; i++) rounds.push(['#000099', '#000066'], ['#000033', '#000066'])
    const spot = weakSpot(play(rounds))
    expect(spot?.channel).toBe('b')
    expect(spot?.message).toMatch(/Blue is your trickiest channel: you get it exact 0%/)
  })

  it('says nothing when every guess was exact', () => {
    expect(weakSpot(play(Array(10).fill(['#123456', '#123456'])))).toBeNull()
  })
})
