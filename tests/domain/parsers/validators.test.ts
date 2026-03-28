import { describe, it, expect } from 'vitest'
import { validateSleepData, validateActivityData } from '@/domain/parsers/validators'

describe('validateSleepData', () => {
  it('returns no warnings for valid data', () => {
    const result = validateSleepData([
      { date: '2024-03-18', score: 78, durationMinutes: 465, restingHR: 54 },
    ])
    expect(result).toHaveLength(0)
  })

  it('warns on out-of-range sleep score', () => {
    const result = validateSleepData([
      { date: '2024-03-18', score: 120 },
    ])
    expect(result.length).toBeGreaterThan(0)
    expect(result[0].field).toBe('score')
  })

  it('warns on excessive sleep duration', () => {
    const result = validateSleepData([
      { date: '2024-03-18', durationMinutes: 2000 },
    ])
    expect(result[0].field).toBe('durationMinutes')
  })

  it('warns on duplicate dates', () => {
    const result = validateSleepData([
      { date: '2024-03-18', score: 78 },
      { date: '2024-03-18', score: 80 },
    ])
    expect(result.some((w) => w.message.includes('Duplicate'))).toBe(true)
  })
})

describe('validateActivityData', () => {
  it('returns no warnings for valid data', () => {
    const result = validateActivityData([
      { date: '2024-03-18', type: 'run', durationMinutes: 45, avgHR: 148 },
    ])
    expect(result).toHaveLength(0)
  })

  it('warns on unusual HR', () => {
    const result = validateActivityData([
      { date: '2024-03-18', type: 'run', avgHR: 300 },
    ])
    expect(result[0].field).toBe('avgHR')
  })
})
