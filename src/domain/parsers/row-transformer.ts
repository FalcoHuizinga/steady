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

// Month name/abbreviation to number
const MONTH_MAP: Record<string, string> = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12',
}

function resolveMonthDay(monthStr: string, dayStr: string, yearHint?: number): string | null {
  const month = MONTH_MAP[monthStr.toLowerCase()]
  if (!month) return null
  const day = dayStr.padStart(2, '0')
  const year = yearHint ?? new Date().getFullYear()
  return `${year}-${month}-${day}`
}

function parseDate(raw: string): string | null {
  if (!raw) return null
  const trimmed = raw.trim()

  // Try ISO format: 2024-03-18
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`

  // Try MM/DD/YYYY or M/D/YYYY
  const usMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (usMatch) {
    return `${usMatch[3]}-${usMatch[1].padStart(2, '0')}-${usMatch[2].padStart(2, '0')}`
  }

  // Try DD.MM.YYYY
  const euMatch = trimmed.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/)
  if (euMatch) {
    return `${euMatch[3]}-${euMatch[2].padStart(2, '0')}-${euMatch[1].padStart(2, '0')}`
  }

  // Date range: "Feb 28 - Mar 6" or "Nov 29 – Dec 5" (Garmin weekly export)
  // Use the start date of the range
  const rangeMatch = trimmed.match(
    /^([A-Za-z]+)\s+(\d{1,2})\s*[-–]\s*([A-Za-z]+)\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?$/
  )
  if (rangeMatch) {
    const year = rangeMatch[5] ? Number(rangeMatch[5]) : undefined
    return resolveMonthDay(rangeMatch[1], rangeMatch[2], year)
  }

  // Single month-day range: "Mar 1 - 7" or "Mar 1 – 7"
  const sameMonthRange = trimmed.match(
    /^([A-Za-z]+)\s+(\d{1,2})\s*[-–]\s*(\d{1,2})(?:\s*,?\s*(\d{4}))?$/
  )
  if (sameMonthRange) {
    const year = sameMonthRange[4] ? Number(sameMonthRange[4]) : undefined
    return resolveMonthDay(sameMonthRange[1], sameMonthRange[2], year)
  }

  // Single date with month name: "Mar 18" or "March 18" or "Mar 18, 2024"
  const namedMatch = trimmed.match(
    /^([A-Za-z]+)\s+(\d{1,2})(?:\s*,?\s*(\d{4}))?$/
  )
  if (namedMatch) {
    const year = namedMatch[3] ? Number(namedMatch[3]) : undefined
    return resolveMonthDay(namedMatch[1], namedMatch[2], year)
  }

  // Try Date constructor as fallback
  const d = new Date(trimmed)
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
