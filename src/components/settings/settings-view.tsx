'use client'

import { useCallback, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { db } from '@/infrastructure/db/database'
import { featureFlags } from '@/lib/feature-flags'
import { generateSeedSleep, generateSeedActivities, generateSeedCheckIns } from '@/lib/seed-data'
import { classifyWeek } from '@/domain/engine/classify-week'
import { getWeekStart } from '@/lib/utils'

export function SettingsView() {
  const importRef = useRef<HTMLInputElement>(null)
  const [status, setStatus] = useState<string | null>(null)

  const handleExport = useCallback(async () => {
    const [sleep, activities, checkIns, classifications, sources] =
      await Promise.all([
        db.sleepMetrics.toArray(),
        db.activityMetrics.toArray(),
        db.weeklyCheckIns.toArray(),
        db.weekClassifications.toArray(),
        db.importedSources.toArray(),
      ])

    const data = {
      version: 1,
      exportedAt: new Date().toISOString(),
      sleep,
      activities,
      checkIns,
      classifications,
      sources,
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `steady-export-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatus('Data exported successfully')
  }, [])

  const handleImport = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        const data = JSON.parse(text)

        if (data.version !== 1) {
          setStatus('Unsupported export format')
          return
        }

        if (data.sleep?.length) await db.sleepMetrics.bulkPut(data.sleep)
        if (data.activities?.length) await db.activityMetrics.bulkPut(data.activities)
        if (data.checkIns?.length) await db.weeklyCheckIns.bulkPut(data.checkIns)
        if (data.classifications?.length) await db.weekClassifications.bulkPut(data.classifications)
        if (data.sources?.length) await db.importedSources.bulkPut(data.sources)

        setStatus('Data imported successfully')
      } catch {
        setStatus('Failed to import data. Check file format.')
      }
    },
    []
  )

  const handleLoadSeed = useCallback(async () => {
    const sleep = generateSeedSleep()
    const activities = generateSeedActivities()
    const checkIns = generateSeedCheckIns()

    await db.sleepMetrics.bulkPut(sleep)
    await db.activityMetrics.bulkAdd(activities)
    await db.weeklyCheckIns.bulkPut(checkIns)

    // Classify the seeded weeks
    const weekStarts = [...new Set(checkIns.map((c) => c.weekStart)), getWeekStart()]
    for (const ws of weekStarts) {
      const weekSleep = sleep.filter((s) => {
        const d = new Date(s.date + 'T00:00:00')
        const wsDate = new Date(ws + 'T00:00:00')
        const diff = d.getTime() - wsDate.getTime()
        return diff >= 0 && diff < 7 * 86400000
      })
      const weekActivities = activities.filter((a) => {
        const d = new Date(a.date + 'T00:00:00')
        const wsDate = new Date(ws + 'T00:00:00')
        const diff = d.getTime() - wsDate.getTime()
        return diff >= 0 && diff < 7 * 86400000
      })
      const checkIn = checkIns.find((c) => c.weekStart === ws) ?? null
      const classification = classifyWeek({
        weekStart: ws,
        sleep: weekSleep,
        activities: weekActivities,
        checkIn,
        restingHRBaseline: 54,
      })
      await db.weekClassifications.put(classification)
    }

    setStatus(`Loaded ${sleep.length} sleep + ${activities.length} activity + ${checkIns.length} check-in records`)
  }, [])

  const handleClearData = useCallback(async () => {
    if (!confirm('This will delete all your data. This cannot be undone.')) return
    await Promise.all([
      db.sleepMetrics.clear(),
      db.activityMetrics.clear(),
      db.weeklyCheckIns.clear(),
      db.weekClassifications.clear(),
      db.importedSources.clear(),
    ])
    setStatus('All data cleared')
  }, [])

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-stone-800">Settings</h2>

      <Card>
        <CardContent className="pt-5 space-y-4">
          <h3 className="text-sm font-semibold text-stone-700">Data</h3>

          <div className="space-y-3">
            <Button variant="outline" onClick={handleExport} className="w-full">
              Export all data as JSON
            </Button>

            <Button
              variant="outline"
              onClick={() => importRef.current?.click()}
              className="w-full"
            >
              Import data from JSON
            </Button>
            <input
              ref={importRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
          </div>

          <Separator />

          <Button variant="outline" onClick={handleLoadSeed} className="w-full">
            Load sample data (4 weeks)
          </Button>

          <Separator />

          <Button
            variant="outline"
            onClick={handleClearData}
            className="w-full text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            Clear all data
          </Button>
        </CardContent>
      </Card>

      {featureFlags.garminConnect ? (
        <Card>
          <CardContent className="pt-5 space-y-2">
            <h3 className="text-sm font-semibold text-stone-700">
              Garmin Connect
            </h3>
            <p className="text-sm text-stone-500">
              Garmin integration is available. Configure in environment variables.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-5 space-y-2">
            <h3 className="text-sm font-semibold text-stone-700">
              Garmin Connect
            </h3>
            <p className="text-sm text-stone-500">
              Garmin integration requires approved developer access and OAuth
              credentials. The app is fully functional without it — use CSV
              export from Garmin Connect instead.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="pt-5 space-y-2">
          <h3 className="text-sm font-semibold text-stone-700">About</h3>
          <p className="text-sm text-stone-500">
            Steady v0.1.0
          </p>
          <p className="text-xs text-stone-400">
            All data is stored locally on your device. No account required. No
            data leaves this device unless you export it.
          </p>
        </CardContent>
      </Card>

      {status && (
        <div className="bg-stone-100 rounded-lg p-3 text-center">
          <p className="text-sm text-stone-600">{status}</p>
        </div>
      )}
    </div>
  )
}
