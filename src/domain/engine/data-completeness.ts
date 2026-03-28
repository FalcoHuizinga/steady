import type { WeekData } from './types'

const WEIGHT_CHECKIN = 0.4
const WEIGHT_SLEEP = 0.35
const WEIGHT_ACTIVITIES = 0.25

export function computeDataCompleteness(data: WeekData): number {
  let score = 0

  // Check-in completeness (all or nothing)
  if (data.checkIn) {
    score += WEIGHT_CHECKIN
  }

  // Sleep data completeness (proportion of days with any data)
  if (data.sleep.length > 0) {
    const daysWithScore = data.sleep.filter((s) => s.score != null).length
    const daysWithDuration = data.sleep.filter(
      (s) => s.durationMinutes != null
    ).length
    const bestCoverage = Math.max(daysWithScore, daysWithDuration)
    score += WEIGHT_SLEEP * Math.min(bestCoverage / 7, 1)
  }

  // Activity data completeness
  if (data.activities.length > 0) {
    const uniqueDays = new Set(data.activities.map((a) => a.date)).size
    score += WEIGHT_ACTIVITIES * Math.min(uniqueDays / 7, 1)
  }

  return Math.round(score * 100) / 100
}
