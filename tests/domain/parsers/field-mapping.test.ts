import { describe, it, expect } from 'vitest'
import { detectMappings, toFieldMappings } from '@/domain/parsers/field-mapping'

describe('detectMappings', () => {
  it('maps exact Garmin-style headers', () => {
    const headers = ['Date', 'Sleep Score', 'Sleep Duration', 'Resting Heart Rate']
    const result = detectMappings(headers)
    expect(result.find((m) => m.targetField?.key === 'date')?.confidence).toBe('auto')
    expect(result.find((m) => m.targetField?.key === 'sleepScore')?.confidence).toBe('auto')
    expect(result.find((m) => m.targetField?.key === 'sleepDuration')?.confidence).toBe('auto')
    expect(result.find((m) => m.targetField?.key === 'restingHR')?.confidence).toBe('auto')
  })

  it('maps snake_case headers', () => {
    const headers = ['date', 'sleep_score', 'resting_hr', 'activity_type']
    const result = detectMappings(headers)
    expect(result.filter((m) => m.confidence === 'auto')).toHaveLength(4)
  })

  it('handles unknown headers gracefully', () => {
    const headers = ['random_column', 'another_thing', 'Date']
    const result = detectMappings(headers)
    const unmapped = result.filter((m) => m.targetField == null)
    expect(unmapped.length).toBe(2)
    expect(result.find((m) => m.targetField?.key === 'date')).toBeDefined()
  })

  it('avoids duplicate target assignments', () => {
    const headers = ['date', 'day', 'calendar_date']
    const result = detectMappings(headers)
    const dateTargets = result.filter((m) => m.targetField?.key === 'date')
    expect(dateTargets.length).toBe(1)
  })

  it('converts to FieldMapping array', () => {
    const headers = ['Date', 'Sleep Score']
    const detected = detectMappings(headers)
    const mappings = toFieldMappings(detected)
    expect(mappings.length).toBeGreaterThan(0)
    expect(mappings[0].sourceColumn).toBeDefined()
    expect(mappings[0].targetField).toBeDefined()
    expect(['auto', 'suggested', 'manual']).toContain(mappings[0].confidence)
  })
})
