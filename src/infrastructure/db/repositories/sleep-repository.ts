import { db } from '../database'
import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import { getWeekDates } from '@/lib/utils'

export const sleepRepository = {
  async getByDate(date: string): Promise<DailySleepMetrics | undefined> {
    return db.sleepMetrics.get(date)
  },

  async getByDateRange(
    start: string,
    end: string
  ): Promise<DailySleepMetrics[]> {
    return db.sleepMetrics.where('date').between(start, end, true, true).toArray()
  },

  async getWeekData(weekStart: string): Promise<DailySleepMetrics[]> {
    const dates = getWeekDates(weekStart)
    return db.sleepMetrics
      .where('date')
      .between(dates[0], dates[6], true, true)
      .toArray()
  },

  async upsertDay(data: DailySleepMetrics): Promise<void> {
    await db.sleepMetrics.put(data)
  },

  async bulkUpsert(data: DailySleepMetrics[]): Promise<void> {
    await db.sleepMetrics.bulkPut(data)
  },
}
