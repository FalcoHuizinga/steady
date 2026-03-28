import Dexie, { type Table } from 'dexie'
import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import type { WeeklyCheckIn } from '@/domain/models/weekly-check-in'
import type { WeekClassification } from '@/domain/models/week-classification'
import type { ImportedSource } from '@/domain/models/imported-source'
import type { UserPreferences } from '@/domain/models/user-preferences'

export class SteadyDatabase extends Dexie {
  sleepMetrics!: Table<DailySleepMetrics, string>
  activityMetrics!: Table<DailyActivityMetrics & { id?: number }, number>
  weeklyCheckIns!: Table<WeeklyCheckIn, string>
  weekClassifications!: Table<WeekClassification, string>
  importedSources!: Table<ImportedSource, string>
  userPreferences!: Table<UserPreferences & { key: string }, string>

  constructor() {
    super('SteadyDB')

    this.version(1).stores({
      sleepMetrics: 'date',
      activityMetrics: '++id, date, [date+type]',
      weeklyCheckIns: 'weekStart',
      weekClassifications: 'weekStart',
      importedSources: 'id, importedAt',
      userPreferences: 'key',
    })
  }
}

export const db = new SteadyDatabase()
