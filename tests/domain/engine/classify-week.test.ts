import { describe, it, expect } from 'vitest'
import { classifyWeek } from '@/domain/engine/classify-week'
import {
  makeWeekData,
  makeEmptyWeekData,
  makeGreenWeekData,
  makeOrangeWeekData,
  makeRedWeekData,
  makeWeekSleep,
  makeCheckIn,
} from '../../helpers/fixtures'

describe('classifyWeek', () => {
  describe('green classification', () => {
    it('classifies a healthy week as green', () => {
      const result = classifyWeek(makeGreenWeekData())
      expect(result.color).toBe('green')
      expect(result.confidence).toBeGreaterThan(0.5)
    })

    it('classifies empty data as green with zero confidence', () => {
      const result = classifyWeek(makeEmptyWeekData())
      expect(result.color).toBe('green')
      expect(result.confidence).toBe(0)
      expect(result.reasoning).toContain('No data available')
    })

    it('returns green when only 1 orange signal', () => {
      const data = makeWeekData({
        checkIn: makeCheckIn({ workPressure: 3 }),
      })
      const result = classifyWeek(data)
      expect(result.color).toBe('green')
    })
  })

  describe('orange classification', () => {
    it('classifies a week with 2+ orange signals as orange', () => {
      const result = classifyWeek(makeOrangeWeekData())
      expect(result.color).toBe('orange')
    })

    it('goes orange when subjective signals are moderately elevated', () => {
      const data = makeWeekData({
        checkIn: makeCheckIn({
          morningEnergy: 3,
          workPressure: 3,
        }),
      })
      const result = classifyWeek(data)
      expect(result.color).toBe('orange')
    })

    it('goes orange with sleep issues and one subjective signal', () => {
      const data = makeWeekData({
        sleep: makeWeekSleep({ score: 63 }),
        checkIn: makeCheckIn({ lingeringFatigue: 3 }),
      })
      const result = classifyWeek(data)
      expect(result.color).toBe('orange')
    })
  })

  describe('red classification', () => {
    it('classifies a heavily loaded week as red', () => {
      const result = classifyWeek(makeRedWeekData())
      expect(result.color).toBe('red')
    })

    it('goes red with severe fatigue override', () => {
      const data = makeWeekData({
        checkIn: makeCheckIn({
          lingeringFatigue: 5,
          morningEnergy: 5,
        }),
      })
      const result = classifyWeek(data)
      expect(result.color).toBe('red')
    })

    it('goes red with 3+ red signals', () => {
      const data = makeWeekData({
        sleep: makeWeekSleep({ score: 55, durationMinutes: 340, needMinutes: 480, debtMinutes: 140 }),
        checkIn: makeCheckIn({
          morningEnergy: 4,
          resistanceToIntensity: 4,
          lingeringFatigue: 4,
        }),
      })
      const result = classifyWeek(data)
      expect(result.color).toBe('red')
    })

    it('goes red with 1 red + 2 orange signals', () => {
      const data = makeWeekData({
        sleep: makeWeekSleep({ score: 58 }),
        checkIn: makeCheckIn({
          morningEnergy: 3,
          workPressure: 3,
        }),
      })
      const result = classifyWeek(data)
      // 1 red (sleep score < 60) + 2 orange (morning energy, work pressure) = red
      expect(result.color).toBe('red')
    })
  })

  describe('reasoning', () => {
    it('includes explanation for green weeks', () => {
      const result = classifyWeek(makeGreenWeekData())
      expect(result.reasoning).toContain('margin')
    })

    it('includes explanation for orange weeks', () => {
      const result = classifyWeek(makeOrangeWeekData())
      expect(result.reasoning).toContain('thin')
    })

    it('includes explanation for red weeks', () => {
      const result = classifyWeek(makeRedWeekData())
      expect(result.reasoning).toContain('Recovery first')
    })

    it('notes limited data when completeness is low', () => {
      const data = makeWeekData({
        sleep: [],
        activities: [],
        checkIn: makeCheckIn({ morningEnergy: 3, workPressure: 3 }),
      })
      const result = classifyWeek(data)
      expect(result.reasoning).toContain('limited data')
    })
  })

  describe('data completeness', () => {
    it('returns 0 for empty data', () => {
      const result = classifyWeek(makeEmptyWeekData())
      expect(result.dataCompleteness).toBe(0)
    })

    it('returns high completeness for full data', () => {
      const result = classifyWeek(makeGreenWeekData())
      expect(result.dataCompleteness).toBeGreaterThan(0.8)
    })

    it('returns partial completeness for check-in only', () => {
      const data = makeWeekData({ sleep: [], activities: [] })
      const result = classifyWeek(data)
      expect(result.dataCompleteness).toBe(0.4)
    })
  })

  describe('signal tracking', () => {
    it('returns all signals including non-triggered ones', () => {
      const result = classifyWeek(makeGreenWeekData())
      expect(result.signals.length).toBe(11)
    })

    it('has triggered signals for orange classification', () => {
      const result = classifyWeek(makeOrangeWeekData())
      const triggered = result.signals.filter((s) => s.triggered)
      expect(triggered.length).toBeGreaterThanOrEqual(2)
    })
  })
})
