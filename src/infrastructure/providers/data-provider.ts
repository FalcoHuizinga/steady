import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'

export interface DataProviderResult {
  sleep: DailySleepMetrics[]
  activities: DailyActivityMetrics[]
  dateRange?: { start: string; end: string }
  warnings: string[]
}

export interface DataProvider {
  id: string
  name: string
  description: string
  isAvailable(): boolean | Promise<boolean>
  fetchData(dateRange?: { start: string; end: string }): Promise<DataProviderResult>
}
