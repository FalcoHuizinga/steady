import Papa from 'papaparse'
import { detectMappings, type DetectedMapping } from './field-mapping'

export interface ParsedCSVResult {
  headers: string[]
  rows: Record<string, string>[]
  detectedMappings: DetectedMapping[]
  rowCount: number
  errors: ParseError[]
}

export interface ParseError {
  row?: number
  message: string
}

export function parseCSV(content: string): ParsedCSVResult {
  const errors: ParseError[] = []

  const result = Papa.parse<Record<string, string>>(content, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  })

  if (result.errors.length > 0) {
    for (const err of result.errors) {
      errors.push({
        row: err.row,
        message: err.message,
      })
    }
  }

  const headers = result.meta.fields ?? []
  const rows = result.data

  if (headers.length === 0) {
    errors.push({ message: 'No headers detected in CSV file' })
    return { headers: [], rows: [], detectedMappings: [], rowCount: 0, errors }
  }

  const detectedMappings = detectMappings(headers)

  return {
    headers,
    rows,
    detectedMappings,
    rowCount: rows.length,
    errors,
  }
}
