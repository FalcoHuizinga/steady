import { db } from '../database'
import type { WeeklyCheckIn } from '@/domain/models/weekly-check-in'

export const checkInRepository = {
  async getByWeek(weekStart: string): Promise<WeeklyCheckIn | undefined> {
    return db.weeklyCheckIns.get(weekStart)
  },

  async upsert(data: WeeklyCheckIn): Promise<void> {
    await db.weeklyCheckIns.put(data)
  },

  async getRecent(count: number = 12): Promise<WeeklyCheckIn[]> {
    return db.weeklyCheckIns
      .orderBy('weekStart')
      .reverse()
      .limit(count)
      .toArray()
  },
}
