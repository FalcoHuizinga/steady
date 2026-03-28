import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import type { FieldMapping } from '@/domain/models/imported-source'
import { KNOWN_FIELD_MAP } from './known-fields'

export interface TransformResult {
  sleep: DailySleepMetrics[]
  activities: DailyActivityMetrics[]
  warnings: string[]
  dateRange: { start: string; end: string } | undefined
}

function parseDate(raw: string): string | null {
  if (!raw) return null
  // Try ISO format
  const isoMatch = raw.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`
  // Try MM/DD/YYYY or M/D/YYYY
  const usMatch = raw.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (usMatch) {
    return `${usMatch[3]}-${usMatch[1].padStart(2, '0')}-${usMatch[2].padStart(2, '0')}`
  }
  // Try DD/MM/YYYY
  const euMatch = raw.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)
  if (euMatch) {
    return `${euMatch[3]}-${euMatch[2].padStart(2, '0')}-${euMatch[1].padStart(2, '0')}`
  }
  // Try Date constructor as fallback
  const d = new Date(raw)
  if (!isNaN(d.getTime())) return d.toISOString().split('T')[0]
  return null
}

export function transformRows(
  rows: Record<string, string>[],
  mappings: FieldMapping[]
): TransformResult {
  const warnings: string[] = []
  const sleepMap = new Map<string, DailySleepMetrics>()
  const activities: DailyActivityMetrics[] = []
  const dates: string[] = []

  const mappingLookup = new Map<string, string>()
  for (const m of mappings) {
    mappingLookup.set(m.targetField, m.sourceColumn)
  }

  const dateCol = mappingLookup.get('date')
  if (!dateCol) {
    warnings.push('No date column mapped — cannot process rows')
    return { sleep: [], activities: [], warnings, dateRange: undefined }
  }

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const rawDate = row[dateCol]
    const date = parseDate(rawDate)

    if (!date) {
      warnings.push(`Row ${i + 1}: Could not parse date "${rawDate}"`)
      continue
    }

    dates.push(date)

    // Extract sleep metrics
    const hasSleepData = ['sleepScore', 'sleepDuration', 'sleepNeed', 'sleepDebt', 'restingHR']
      .some((k) => mappingLookup.has(k))

    if (hasSleepData) {
      const existing = sleepMap.get(date) ?? { date }
      const sleep: DailySleepMetrics = { ...existing }

      for (const fieldKey of ['sleepScore', 'sleepDuration', 'sleepNeed', 'sleepDebt', 'restingHR']) {
        const col = mappingLookup.get(fieldKey)
        if (!col || !row[col]) continue
        const field = KNOWN_FIELD_MAP.get(fieldKey)
        if (!field?.transform) continue
        const val = field.transform(row[col])
        if (val != null) {
          switch (fieldKey) {
            case 'sleepScore': sleep.score = val as number; break
            case 'sleepDuration': sleep.durationMinutes = val as number; break
            case 'sleepNeed': sleep.needMinutes = val as number; break
            case 'sleepDebt': sleep.debtMinutes = val as number; break
            case 'restingHR': sleep.restingHR = val as number; break
          }
        }
      }

      sleepMap.set(date, sleep)
    }

    // Extract activity metrics
    const actTypeCol = mappingLookup.get('activityType')
    if (actTypeCol && row[actTypeCol]) {
      const typeField = KNOWN_FIELD_MAP.get('activityType')
      const actType = (typeField?.transform?.(row[actTypeCol]) ?? 'other') as string

      const activity: DailyActivityMetrics = {
        date,
        type: actType as DailyActivityMetrics['type'],
      }

      for (const fieldKey of ['activityDuration', 'distance', 'steps', 'intensityMinutes', 'calories', 'avgHR', 'trainingLoad']) {
        const col = mappingLookup.get(fieldKey)
        if (!col || !row[col]) continue
        const field = KNOWN_FIELD_MAP.get(fieldKey)
        if (!field?.transform) continue
        const val = field.transform(row[col])
        if (val != null) {
          switch (fieldKey) {
            case 'activityDuration': activity.durationMinutes = val as number; break
            case 'distance': activity.distanceKm = val as number; break
            case 'steps': activity.steps = val as number; break
            case 'intensityMinutes': activity.intensityMinutes = val as number; break
            case 'calories': activity.calories = val as number; break
            case 'avgHR': activity.avgHR = val as number; break
            case 'trainingLoad': activity.trainingLoad = val as number; break
          }
        }
      }

      activities.push(activity)
    }
  }

  const sortedDates = dates.sort()
  const dateRange = sortedDates.length > 0
    ? { start: sortedDates[0], end: sortedDates[sortedDates.length - 1] }
    : undefined

  return {
    sleep: Array.from(sleepMap.values()),
    activities,
    warnings,
    dateRange,
  }
}
