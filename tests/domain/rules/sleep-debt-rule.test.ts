import { describe, it, expect } from 'vitest'
import { sleepDebtRule } from '@/domain/rules/sleep-debt-rule'
import { makeWeekData, makeWeekSleep } from '../../helpers/fixtures'

describe('sleepDebtRule', () => {
  it('returns green when no sleep debt', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ debtMinutes: 0 }),
    })
    const result = sleepDebtRule(data)
    expect(result.triggered).toBe(false)
    expect(result.severity).toBe('green')
  })

  it('returns orange for moderate sleep debt', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ debtMinutes: 20 }), // 20 * 7 = 140 > 120
    })
    const result = sleepDebtRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('orange')
  })

  it('returns red for severe sleep debt', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ debtMinutes: 40 }), // 40 * 7 = 280 > 240
    })
    const result = sleepDebtRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('calculates debt from duration vs need', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({
        debtMinutes: undefined,
        durationMinutes: 420,
        needMinutes: 480,
      }),
    })
    const result = sleepDebtRule(data)
    // 60 min * 7 days = 420 min > 240 = red
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('returns green with no sleep data', () => {
    const data = makeWeekData({ sleep: [] })
    const result = sleepDebtRule(data)
    expect(result.triggered).toBe(false)
  })
})
