import { describe, it, expect } from 'vitest'
import { transformRows } from '@/domain/parsers/row-transformer'
import type { FieldMapping } from '@/domain/models/imported-source'

describe('transformRows', () => {
  const sleepMappings: FieldMapping[] = [
    { sourceColumn: 'Date', targetField: 'date', confidence: 'auto' },
    { sourceColumn: 'Sleep Score', targetField: 'sleepScore', confidence: 'auto' },
    { sourceColumn: 'Sleep Duration', targetField: 'sleepDuration', confidence: 'auto' },
    { sourceColumn: 'Resting HR', targetField: 'restingHR', confidence: 'auto' },
  ]

  const activityMappings: FieldMapping[] = [
    { sourceColumn: 'Date', targetField: 'date', confidence: 'auto' },
    { sourceColumn: 'Type', targetField: 'activityType', confidence: 'auto' },
    { sourceColumn: 'Duration', targetField: 'activityDuration', confidence: 'auto' },
    { sourceColumn: 'Distance', targetField: 'distance', confidence: 'auto' },
  ]

  it('transforms sleep rows', () => {
    const rows = [
      { 'Date': '2024-03-18', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' },
      { 'Date': '2024-03-19', 'Sleep Score': '72', 'Sleep Duration': '7:20', 'Resting HR': '55' },
    ]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(2)
    expect(result.sleep[0].score).toBe(78)
    expect(result.sleep[0].durationMinutes).toBe(465) // 7:45
    expect(result.sleep[0].restingHR).toBe(54)
    expect(result.warnings).toHaveLength(0)
  })

  it('transforms activity rows', () => {
    const rows = [
      { 'Date': '2024-03-18', 'Type': 'Running', 'Duration': '45', 'Distance': '8.2' },
      { 'Date': '2024-03-19', 'Type': 'Strength Training', 'Duration': '50', 'Distance': '' },
    ]
    const result = transformRows(rows, activityMappings)
    expect(result.activities).toHaveLength(2)
    expect(result.activities[0].type).toBe('run')
    expect(result.activities[0].durationMinutes).toBe(45)
    expect(result.activities[1].type).toBe('strength')
  })

  it('handles US date format', () => {
    const rows = [{ 'Date': '03/18/2024', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep[0].date).toBe('2024-03-18')
  })

  it('warns on unparseable dates', () => {
    const rows = [{ 'Date': 'not-a-date', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.warnings.length).toBeGreaterThan(0)
    expect(result.sleep).toHaveLength(0)
  })

  it('warns when no date column mapped', () => {
    const result = transformRows([{}], [])
    expect(result.warnings[0]).toContain('No date column')
  })

  it('computes date range', () => {
    const rows = [
      { 'Date': '2024-03-20', 'Sleep Score': '80', 'Sleep Duration': '8:00', 'Resting HR': '53' },
      { 'Date': '2024-03-18', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' },
    ]
    const result = transformRows(rows, sleepMappings)
    expect(result.dateRange?.start).toBe('2024-03-18')
    expect(result.dateRange?.end).toBe('2024-03-20')
  })

  it('parses Garmin date range across months: "Feb 28 - Mar 6"', () => {
    const rows = [{ 'Date': 'Feb 28 - Mar 6', 'Sleep Score': '72', 'Sleep Duration': '7:20', 'Resting HR': '55' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toMatch(/^\d{4}-02-28$/)
    expect(result.warnings).toHaveLength(0)
  })

  it('parses Garmin date range within same month: "Mar 1 - 7"', () => {
    const rows = [{ 'Date': 'Mar 1 - 7', 'Sleep Score': '80', 'Sleep Duration': '8:00', 'Resting HR': '53' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toMatch(/^\d{4}-03-01$/)
  })

  it('parses date ranges with en-dash: "Nov 29 – Dec 5"', () => {
    const rows = [{ 'Date': 'Nov 29 – Dec 5', 'Sleep Score': '65', 'Sleep Duration': '6:45', 'Resting HR': '58' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toMatch(/^\d{4}-11-29$/)
  })

  it('parses date range with year: "Aug 30 - Sep 5, 2025"', () => {
    const rows = [{ 'Date': 'Aug 30 - Sep 5, 2025', 'Sleep Score': '70', 'Sleep Duration': '7:00', 'Resting HR': '56' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toBe('2025-08-30')
  })

  it('parses single named date: "Mar 18"', () => {
    const rows = [{ 'Date': 'Mar 18', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toMatch(/^\d{4}-03-18$/)
  })

  it('parses named date with year: "January 5, 2025"', () => {
    const rows = [{ 'Date': 'January 5, 2025', 'Sleep Score': '78', 'Sleep Duration': '7:45', 'Resting HR': '54' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].date).toBe('2025-01-05')
  })

  it('handles missing optional fields gracefully', () => {
    const rows = [{ 'Date': '2024-03-18', 'Sleep Score': '', 'Sleep Duration': '7:45', 'Resting HR': '' }]
    const result = transformRows(rows, sleepMappings)
    expect(result.sleep).toHaveLength(1)
    expect(result.sleep[0].score).toBeUndefined()
    expect(result.sleep[0].durationMinutes).toBe(465)
  })
})
