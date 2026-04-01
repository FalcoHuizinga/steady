import { KNOWN_FIELDS, type KnownField } from './known-fields'
import type { FieldMapping } from '@/domain/models/imported-source'

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

function similarity(a: string, b: string): number {
  const na = normalize(a)
  const nb = normalize(b)
  if (na === nb) return 1
  if (na.includes(nb) || nb.includes(na)) return 0.8
  // Word overlap
  const wordsA = new Set(na.split('_'))
  const wordsB = new Set(nb.split('_'))
  const intersection = [...wordsA].filter((w) => wordsB.has(w))
  if (intersection.length === 0) return 0
  return intersection.length / Math.max(wordsA.size, wordsB.size)
}

export interface DetectedMapping {
  sourceColumn: string
  targetField: KnownField | null
  confidence: 'auto' | 'suggested' | 'manual' | 'none'
  score: number
}

export function detectMappings(headers: string[]): DetectedMapping[] {
  const usedTargets = new Set<string>()

  // First pass: exact and high-confidence matches
  const results: DetectedMapping[] = headers.map((header) => {
    let bestField: KnownField | null = null
    let bestScore = 0

    for (const field of KNOWN_FIELDS) {
      for (const alias of field.aliases) {
        const score = similarity(header, alias)
        if (score > bestScore) {
          bestScore = score
          bestField = field
        }
      }
    }

    return { sourceColumn: header, targetField: bestField, confidence: 'none' as const, score: bestScore }
  })

  // Assign in order of confidence, avoiding duplicates
  const sorted = results
    .map((r, i) => ({ ...r, index: i }))
    .sort((a, b) => b.score - a.score)

  for (const item of sorted) {
    if (item.targetField && !usedTargets.has(item.targetField.key)) {
      if (item.score >= 0.8) {
        results[item.index].confidence = 'auto'
        usedTargets.add(item.targetField.key)
      } else if (item.score >= 0.5) {
        results[item.index].confidence = 'suggested'
        usedTargets.add(item.targetField.key)
      } else {
        results[item.index].targetField = null
      }
    } else if (item.targetField && usedTargets.has(item.targetField.key)) {
      results[item.index].targetField = null
      results[item.index].confidence = 'none'
    }
  }

  return results
}

export function toFieldMappings(detected: DetectedMapping[]): FieldMapping[] {
  return detected
    .filter((d) => d.targetField != null && d.confidence !== 'none')
    .map((d) => ({
      sourceColumn: d.sourceColumn,
      targetField: d.targetField!.key,
      confidence: d.confidence as 'auto' | 'suggested',
    }))
}
