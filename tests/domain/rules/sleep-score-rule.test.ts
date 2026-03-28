import { describe, it, expect } from 'vitest'
import { sleepScoreRule } from '@/domain/rules/sleep-score-rule'
import { makeWeekData, makeWeekSleep } from '../../helpers/fixtures'

describe('sleepScoreRule', () => {
  it('returns green for good sleep scores', () => {
    const data = makeWeekData({ sleep: makeWeekSleep({ score: 80 }) })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(false)
    expect(result.severity).toBe('green')
  })

  it('returns orange for sleep scores around 60-65', () => {
    const data = makeWeekData({ sleep: makeWeekSleep({ score: 63 }) })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('orange')
  })

  it('returns red for sleep scores below 60', () => {
    const data = makeWeekData({ sleep: makeWeekSleep({ score: 55 }) })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('returns green with no sleep data', () => {
    const data = makeWeekData({ sleep: [] })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(false)
  })

  it('handles missing score fields', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep({ score: undefined }),
    })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(false)
    expect(result.label).toContain('No sleep score')
  })

  it('triggers orange when 3+ days below 65', () => {
    const sleep = makeWeekSleep({ score: 70 })
    sleep[0].score = 60
    sleep[1].score = 62
    sleep[2].score = 63
    const data = makeWeekData({ sleep })
    const result = sleepScoreRule(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('orange')
  })
})
