'use client'

import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/infrastructure/db/database'
import { getWeekDates } from '@/lib/utils'
import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import type { WeeklyCheckIn } from '@/domain/models/weekly-check-in'
import type { WeekClassification } from '@/domain/models/week-classification'
import type { UserPreferences } from '@/domain/models/user-preferences'
import { DEFAULT_PREFERENCES } from '@/domain/models/user-preferences'

export function useSleepData(weekStart: string): DailySleepMetrics[] | undefined {
  return useLiveQuery(() => {
    const dates = getWeekDates(weekStart)
    return db.sleepMetrics
      .where('date')
      .between(dates[0], dates[6], true, true)
      .toArray()
  }, [weekStart])
}

export function useActivityData(weekStart: string): DailyActivityMetrics[] | undefined {
  return useLiveQuery(() => {
    const dates = getWeekDates(weekStart)
    return db.activityMetrics
      .where('date')
      .between(dates[0], dates[6], true, true)
      .toArray()
  }, [weekStart])
}

export function useWeeklyCheckIn(weekStart: string): WeeklyCheckIn | undefined | null {
  return useLiveQuery(
    () => db.weeklyCheckIns.get(weekStart).then((r) => r ?? null),
    [weekStart]
  )
}

export function useClassification(weekStart: string): WeekClassification | undefined | null {
  return useLiveQuery(
    () => db.weekClassifications.get(weekStart).then((r) => r ?? null),
    [weekStart]
  )
}

export function useClassificationHistory(count: number = 12): WeekClassification[] | undefined {
  return useLiveQuery(
    () =>
      db.weekClassifications
        .orderBy('weekStart')
        .reverse()
        .limit(count)
        .toArray(),
    [count]
  )
}

export function usePreferences(): UserPreferences | undefined {
  return useLiveQuery(async () => {
    const row = await db.userPreferences.get('default')
    if (!row) return DEFAULT_PREFERENCES
    const { key: _, ...prefs } = row
    return prefs as UserPreferences
  })
}
