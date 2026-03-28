import { db } from '../database'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import { getWeekDates } from '@/lib/utils'

export const activityRepository = {
  async getByDate(date: string): Promise<DailyActivityMetrics[]> {
    return db.activityMetrics.where('date').equals(date).toArray()
  },

  async getByDateRange(
    start: string,
    end: string
  ): Promise<DailyActivityMetrics[]> {
    return db.activityMetrics
      .where('date')
      .between(start, end, true, true)
      .toArray()
  },

  async getWeekData(weekStart: string): Promise<DailyActivityMetrics[]> {
    const dates = getWeekDates(weekStart)
    return db.activityMetrics
      .where('date')
      .between(dates[0], dates[6], true, true)
      .toArray()
  },

  async add(data: DailyActivityMetrics): Promise<void> {
    await db.activityMetrics.add(data)
  },

  async bulkAdd(data: DailyActivityMetrics[]): Promise<void> {
    await db.activityMetrics.bulkAdd(data)
  },
}
