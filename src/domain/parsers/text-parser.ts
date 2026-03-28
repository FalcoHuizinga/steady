import { parseCSV, type ParsedCSVResult } from './csv-parser'

export interface TextParseResult {
  format: 'csv' | 'tsv' | 'unknown'
  csvResult: ParsedCSVResult | null
  rawLines: string[]
}

function detectFormat(content: string): 'csv' | 'tsv' | 'unknown' {
  const lines = content.trim().split('\n').slice(0, 5)
  if (lines.length === 0) return 'unknown'

  const firstLine = lines[0]
  const tabCount = (firstLine.match(/\t/g) || []).length
  const commaCount = (firstLine.match(/,/g) || []).length
  const semiCount = (firstLine.match(/;/g) || []).length

  if (tabCount >= 2) return 'tsv'
  if (commaCount >= 2 || semiCount >= 2) return 'csv'

  // Check if subsequent lines have consistent delimiters
  if (lines.length >= 2) {
    const secondTabCount = (lines[1].match(/\t/g) || []).length
    if (tabCount >= 1 && secondTabCount >= 1 && tabCount === secondTabCount) return 'tsv'
    const secondCommaCount = (lines[1].match(/,/g) || []).length
    if (commaCount >= 1 && secondCommaCount >= 1) return 'csv'
  }

  return 'unknown'
}

function tsvToCSV(content: string): string {
  return content
    .split('\n')
    .map((line) =>
      line
        .split('\t')
        .map((cell) => {
          const trimmed = cell.trim()
          return trimmed.includes(',') ? `"${trimmed}"` : trimmed
        })
        .join(',')
    )
    .join('\n')
}

export function parseTextFile(content: string): TextParseResult {
  const rawLines = content.trim().split('\n')
  const format = detectFormat(content)

  if (format === 'csv') {
    return {
      format: 'csv',
      csvResult: parseCSV(content),
      rawLines,
    }
  }

  if (format === 'tsv') {
    const csvContent = tsvToCSV(content)
    return {
      format: 'tsv',
      csvResult: parseCSV(csvContent),
      rawLines,
    }
  }

  return {
    format: 'unknown',
    csvResult: null,
    rawLines,
  }
}
