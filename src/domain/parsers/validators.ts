import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'

export interface ValidationWarning {
  field: string
  message: string
  row?: number
}

export function validateSleepData(data: DailySleepMetrics[]): ValidationWarning[] {
  const warnings: ValidationWarning[] = []

  for (let i = 0; i < data.length; i++) {
    const d = data[i]
    if (d.score != null && (d.score < 0 || d.score > 100)) {
      warnings.push({ field: 'score', message: `Sleep score ${d.score} out of range (0-100) on ${d.date}`, row: i })
    }
    if (d.durationMinutes != null && d.durationMinutes > 1440) {
      warnings.push({ field: 'durationMinutes', message: `Sleep duration ${d.durationMinutes} min exceeds 24h on ${d.date}`, row: i })
    }
    if (d.restingHR != null && (d.restingHR < 20 || d.restingHR > 200)) {
      warnings.push({ field: 'restingHR', message: `Resting HR ${d.restingHR} seems unusual on ${d.date}`, row: i })
    }
  }

  // Check for duplicate dates
  const dates = data.map((d) => d.date)
  const seen = new Set<string>()
  for (const date of dates) {
    if (seen.has(date)) {
      warnings.push({ field: 'date', message: `Duplicate date: ${date}` })
    }
    seen.add(date)
  }

  return warnings
}

export function validateActivityData(data: DailyActivityMetrics[]): ValidationWarning[] {
  const warnings: ValidationWarning[] = []

  for (let i = 0; i < data.length; i++) {
    const d = data[i]
    if (d.durationMinutes != null && d.durationMinutes > 1440) {
      warnings.push({ field: 'durationMinutes', message: `Activity duration ${d.durationMinutes} min exceeds 24h on ${d.date}`, row: i })
    }
    if (d.avgHR != null && (d.avgHR < 20 || d.avgHR > 250)) {
      warnings.push({ field: 'avgHR', message: `Average HR ${d.avgHR} seems unusual on ${d.date}`, row: i })
    }
  }

  return warnings
}
