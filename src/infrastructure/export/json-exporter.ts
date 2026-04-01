import { db } from '../db/database'

export interface SteadyExport {
  version: number
  exportedAt: string
  sleep: unknown[]
  activities: unknown[]
  checkIns: unknown[]
  classifications: unknown[]
  sources: unknown[]
}

export async function exportAllData(): Promise<SteadyExport> {
  const [sleep, activities, checkIns, classifications, sources] =
    await Promise.all([
      db.sleepMetrics.toArray(),
      db.activityMetrics.toArray(),
      db.weeklyCheckIns.toArray(),
      db.weekClassifications.toArray(),
      db.importedSources.toArray(),
    ])

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    sleep,
    activities,
    checkIns,
    classifications,
    sources,
  }
}

export async function importAllData(data: SteadyExport): Promise<{ imported: number; warnings: string[] }> {
  const warnings: string[] = []
  let imported = 0

  if (data.version !== 1) {
    warnings.push(`Unknown export version ${data.version}, attempting import anyway`)
  }

  if (data.sleep?.length) {
    await db.sleepMetrics.bulkPut(data.sleep as Parameters<typeof db.sleepMetrics.bulkPut>[0])
    imported += data.sleep.length
  }
  if (data.activities?.length) {
    await db.activityMetrics.bulkPut(data.activities as Parameters<typeof db.activityMetrics.bulkPut>[0])
    imported += data.activities.length
  }
  if (data.checkIns?.length) {
    await db.weeklyCheckIns.bulkPut(data.checkIns as Parameters<typeof db.weeklyCheckIns.bulkPut>[0])
    imported += data.checkIns.length
  }
  if (data.classifications?.length) {
    await db.weekClassifications.bulkPut(data.classifications as Parameters<typeof db.weekClassifications.bulkPut>[0])
    imported += data.classifications.length
  }
  if (data.sources?.length) {
    await db.importedSources.bulkPut(data.sources as Parameters<typeof db.importedSources.bulkPut>[0])
    imported += data.sources.length
  }

  return { imported, warnings }
}
