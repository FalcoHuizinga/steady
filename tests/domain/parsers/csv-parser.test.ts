import { describe, it, expect } from 'vitest'
import { parseCSV } from '@/domain/parsers/csv-parser'
import fs from 'fs'
import path from 'path'

describe('parseCSV', () => {
  it('parses a simple CSV string', () => {
    const csv = `Date,Sleep Score,Steps
2024-03-18,78,5000
2024-03-19,72,6200`
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['Date', 'Sleep Score', 'Steps'])
    expect(result.rowCount).toBe(2)
    expect(result.rows[0]['Date']).toBe('2024-03-18')
    expect(result.errors).toHaveLength(0)
  })

  it('auto-detects field mappings', () => {
    const csv = `Date,Sleep Score,Resting Heart Rate
2024-03-18,78,54`
    const result = parseCSV(csv)
    const mapped = result.detectedMappings.filter((m) => m.targetField != null)
    expect(mapped.length).toBeGreaterThanOrEqual(2)
    const dateMapping = result.detectedMappings.find((m) => m.targetField?.key === 'date')
    expect(dateMapping?.confidence).toBe('auto')
  })

  it('handles empty CSV', () => {
    const result = parseCSV('')
    expect(result.headers).toHaveLength(0)
    expect(result.errors.length).toBeGreaterThan(0)
  })

  it('handles CSV with only headers', () => {
    const result = parseCSV('Date,Score\n')
    expect(result.headers).toEqual(['Date', 'Score'])
    expect(result.rowCount).toBe(0)
  })

  it('trims header whitespace', () => {
    const csv = ` Date , Sleep Score \n2024-03-18,78`
    const result = parseCSV(csv)
    expect(result.headers).toEqual(['Date', 'Sleep Score'])
  })

  it('parses the sample sleep CSV file', () => {
    const content = fs.readFileSync(
      path.join(__dirname, '../../../data/sample-sleep.csv'),
      'utf-8'
    )
    const result = parseCSV(content)
    expect(result.rowCount).toBe(14)
    expect(result.errors).toHaveLength(0)
    const sleepScoreMapping = result.detectedMappings.find(
      (m) => m.targetField?.key === 'sleepScore'
    )
    expect(sleepScoreMapping).toBeDefined()
    expect(sleepScoreMapping?.confidence).toBe('auto')
  })

  it('parses the sample activities CSV file', () => {
    const content = fs.readFileSync(
      path.join(__dirname, '../../../data/sample-activities.csv'),
      'utf-8'
    )
    const result = parseCSV(content)
    expect(result.rowCount).toBe(14)
    const typeMapping = result.detectedMappings.find(
      (m) => m.targetField?.key === 'activityType'
    )
    expect(typeMapping).toBeDefined()
  })
})
