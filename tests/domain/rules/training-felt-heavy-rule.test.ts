import { describe, it, expect } from 'vitest'
import { trainingFeltHeavyRule } from '@/domain/rules/training-felt-heavy-rule'
import { makeWeekData, makeCheckIn } from '../../helpers/fixtures'

describe('trainingFeltHeavyRule', () => {
  it('returns green when training feels normal', () => {
    const data = makeWeekData({
      checkIn: makeCheckIn({ trainingFeltHeavy: false }),
    })
    const result = trainingFeltHeavyRule(data)
    expect(result.triggered).toBe(false)
    expect(result.severity).toBe('green')
  })

  it('returns orange when training felt heavy', () => {
    const data = makeWeekData({
      checkIn: makeCheckIn({ trainingFeltHeavy: true }),
    })
    const result = trainingFeltHeavyRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('orange')
  })

  it('returns green with no check-in', () => {
    const data = makeWeekData({ checkIn: null })
    const result = trainingFeltHeavyRule(data)
    expect(result.triggered).toBe(false)
  })
})
