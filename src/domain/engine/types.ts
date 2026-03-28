import type { DailySleepMetrics } from '../models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '../models/daily-activity-metrics'
import type { WeeklyCheckIn } from '../models/weekly-check-in'
import type { SignalResult } from '../models/week-classification'

export interface WeekData {
  weekStart: string
  sleep: DailySleepMetrics[]
  activities: DailyActivityMetrics[]
  checkIn: WeeklyCheckIn | null
  previousWeekCheckIn?: WeeklyCheckIn | null
  restingHRBaseline?: number
}

export type SignalFn = (data: WeekData) => SignalResult
