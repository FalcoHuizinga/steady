import { describe, it, expect } from 'vitest'
import { parseTextFile } from '@/domain/parsers/text-parser'
import fs from 'fs'
import path from 'path'

describe('parseTextFile', () => {
  it('detects CSV format', () => {
    const result = parseTextFile('Date,Score,Steps\n2024-03-18,78,5000')
    expect(result.format).toBe('csv')
    expect(result.csvResult).not.toBeNull()
    expect(result.csvResult?.rowCount).toBe(1)
  })

  it('detects TSV format', () => {
    const result = parseTextFile('date\tsleep_score\tresting_hr\n2024-03-18\t78\t54')
    expect(result.format).toBe('tsv')
    expect(result.csvResult).not.toBeNull()
    expect(result.csvResult?.rowCount).toBe(1)
  })

  it('returns unknown for unstructured text', () => {
    const result = parseTextFile('Just some notes about my training week.\nFelt tired on Tuesday.')
    expect(result.format).toBe('unknown')
    expect(result.csvResult).toBeNull()
    expect(result.rawLines.length).toBe(2)
  })

  it('parses the sample TSV file', () => {
    const content = fs.readFileSync(
      path.join(__dirname, '../../../data/sample-combined.tsv'),
      'utf-8'
    )
    const result = parseTextFile(content)
    expect(result.format).toBe('tsv')
    expect(result.csvResult?.rowCount).toBe(7)
    const dateMapping = result.csvResult?.detectedMappings.find(
      (m) => m.targetField?.key === 'date'
    )
    expect(dateMapping).toBeDefined()
  })
})
