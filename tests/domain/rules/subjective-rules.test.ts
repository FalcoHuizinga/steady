import { describe, it, expect } from 'vitest'
import {
  morningEnergyRule,
  resistanceToIntensityRule,
  workPressureRule,
  lifePressureRule,
  lingeringFatigueRule,
  irritabilityRule,
} from '@/domain/rules/subjective-rules'
import { makeWeekData, makeCheckIn } from '../../helpers/fixtures'

const rules = [
  { name: 'morningEnergyRule', fn: morningEnergyRule, field: 'morningEnergy' as const },
  { name: 'resistanceToIntensityRule', fn: resistanceToIntensityRule, field: 'resistanceToIntensity' as const },
  { name: 'workPressureRule', fn: workPressureRule, field: 'workPressure' as const },
  { name: 'lifePressureRule', fn: lifePressureRule, field: 'lifePressure' as const },
  { name: 'lingeringFatigueRule', fn: lingeringFatigueRule, field: 'lingeringFatigue' as const },
  { name: 'irritabilityRule', fn: irritabilityRule, field: 'irritability' as const },
]

describe('subjective rules', () => {
  for (const { name, fn, field } of rules) {
    describe(name, () => {
      it('returns green for value 1', () => {
        const data = makeWeekData({
          checkIn: makeCheckIn({ [field]: 1 }),
        })
        const result = fn(data)
        expect(result.triggered).toBe(false)
        expect(result.severity).toBe('green')
      })

      it('returns green for value 2', () => {
        const data = makeWeekData({
          checkIn: makeCheckIn({ [field]: 2 }),
        })
        const result = fn(data)
        expect(result.triggered).toBe(false)
        expect(result.severity).toBe('green')
      })

      it('returns orange for value 3', () => {
        const data = makeWeekData({
          checkIn: makeCheckIn({ [field]: 3 }),
        })
        const result = fn(data)
        expect(result.triggered).toBe(true)
        expect(result.severity).toBe('orange')
      })

      it('returns red for value 4', () => {
        const data = makeWeekData({
          checkIn: makeCheckIn({ [field]: 4 }),
        })
        const result = fn(data)
        expect(result.triggered).toBe(true)
        expect(result.severity).toBe('red')
      })

      it('returns red for value 5', () => {
        const data = makeWeekData({
          checkIn: makeCheckIn({ [field]: 5 }),
        })
        const result = fn(data)
        expect(result.triggered).toBe(true)
        expect(result.severity).toBe('red')
      })

      it('returns green with no check-in', () => {
        const data = makeWeekData({ checkIn: null })
        const result = fn(data)
        expect(result.triggered).toBe(false)
      })
    })
  }
})
