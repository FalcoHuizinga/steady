import { describe, it, expect } from 'vitest'
import { restingHRRule } from '@/domain/rules/resting-hr-rule'
import { makeWeekData, makeWeekSleep } from '../../helpers/fixtures'

describe('restingHRRule', () => {
  it('returns green when HR is near baseline', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ restingHR: 56 }),
      restingHRBaseline: 55,
    })
    const result = restingHRRule(data)
    expect(result.triggered).toBe(false)
    expect(result.severity).toBe('green')
  })

  it('returns orange when HR is 5+ bpm above baseline', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ restingHR: 61 }),
      restingHRBaseline: 55,
    })
    const result = restingHRRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('orange')
  })

  it('returns red when HR is 10+ bpm above baseline', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ restingHR: 66 }),
      restingHRBaseline: 55,
    })
    const result = restingHRRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('returns green when no baseline set', () => {
    const data = makeWeekData()
    const result = restingHRRule(data)
    expect(result.triggered).toBe(false)
  })

  it('returns green when no HR data this week', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ restingHR: undefined }),
      restingHRBaseline: 55,
    })
    const result = restingHRRule(data)
    expect(result.triggered).toBe(false)
  })
})
