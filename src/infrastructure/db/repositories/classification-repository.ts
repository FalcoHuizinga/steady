import { db } from '../database'
import type { WeekClassification } from '@/domain/models/week-classification'

export const classificationRepository = {
  async getByWeek(weekStart: string): Promise<WeekClassification | undefined> {
    return db.weekClassifications.get(weekStart)
  },

  async save(data: WeekClassification): Promise<void> {
    await db.weekClassifications.put(data)
  },

  async getHistory(count: number = 12): Promise<WeekClassification[]> {
    return db.weekClassifications
      .orderBy('weekStart')
      .reverse()
      .limit(count)
      .toArray()
  },
}
