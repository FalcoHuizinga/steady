import { describe, it, expect } from 'vitest'
import { severeFatigueOverride } from '@/domain/rules/severe-fatigue-override'
import { makeWeekData, makeCheckIn } from '../../helpers/fixtures'

describe('severeFatigueOverride', () => {
  it('does not trigger on normal values', () => {
    const data = makeWeekData()
    const result = severeFatigueOverride(data)
    expect(result.triggered).toBe(false)
  })

  it('triggers when fatigue=5 and energy=5', () => {
    const data = makeWeekData({
      checkIn: makeCheckIn({
        lingeringFatigue: 5,
        morningEnergy: 5,
      }),
    })
    const result = severeFatigueOverride(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('triggers when fatigue=5, energy=4, irritability=4', () => {
    const data = makeWeekData({
      checkIn: makeCheckIn({
        lingeringFatigue: 5,
        morningEnergy: 4,
        irritability: 4,
      }),
    })
    const result = severeFatigueOverride(data)
    expect(result.triggered).toBe(true)
    expect(result.severity).toBe('red')
  })

  it('does not trigger on moderate fatigue', () => {
    const data = makeWeekData({
      checkIn: makeCheckIn({
        lingeringFatigue: 4,
        morningEnergy: 4,
      }),
    })
    const result = severeFatigueOverride(data)
    expect(result.triggered).toBe(false)
  })

  it('does not trigger without check-in', () => {
    const data = makeWeekData({ checkIn: null })
    const result = severeFatigueOverride(data)
    expect(result.triggered).toBe(false)
  })
})
