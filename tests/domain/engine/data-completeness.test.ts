import { describe, it, expect } from 'vitest'
import { computeDataCompleteness } from '@/domain/engine/data-completeness'
import {
  makeWeekData,
  makeEmptyWeekData,
  makeWeekSleep,
  makeCheckIn,
  makeActivity,
} from '../../helpers/fixtures'

describe('computeDataCompleteness', () => {
  it('returns 0 for empty data', () => {
    expect(computeDataCompleteness(makeEmptyWeekData())).toBe(0)
  })

  it('returns 0.4 for check-in only', () => {
    const data = makeWeekData({ sleep: [], activities: [] })
    expect(computeDataCompleteness(data)).toBe(0.4)
  })

  it('returns 0.35 for full week of sleep only', () => {
    const data = makeWeekData({
      checkIn: null,
      activities: [],
    })
    expect(computeDataCompleteness(data)).toBe(0.35)
  })

  it('returns near 1.0 for full data set', () => {
    const result = computeDataCompleteness(makeWeekData())
    expect(result).toBeGreaterThan(0.8)
  })

  it('handles partial sleep data proportionally', () => {
    const data = makeWeekData({
      sleep: makeWeekSleep().slice(0, 3),
      checkIn: null,
      activities: [],
    })
    const result = computeDataCompleteness(data)
    expect(result).toBeGreaterThan(0.1)
    expect(result).toBeLessThan(0.35)
  })

  it('counts activity days correctly', () => {
    const data = makeWeekData({
      sleep: [],
      checkIn: null,
      activities: [
        makeActivity({ date: '2024-03-18' }),
        makeActivity({ date: '2024-03-18', type: 'walk' }),
        makeActivity({ date: '2024-03-19' }),
      ],
    })
    // 2 unique days out of 7 = 2/7 * 0.25 ≈ 0.07
    const result = computeDataCompleteness(data)
    expect(result).toBeGreaterThan(0.05)
    expect(result).toBeLessThan(0.15)
  })
})
