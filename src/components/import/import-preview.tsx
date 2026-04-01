'use client'

import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useImportWizardStore } from '@/stores/import-wizard-store'
import { sleepRepository, activityRepository, importRepository } from '@/infrastructure/db'
import { toFieldMappings } from '@/domain/parsers/field-mapping'
import { validateSleepData, validateActivityData } from '@/domain/parsers/validators'
import { useClassify } from '@/hooks/use-classification'
import { getWeekStart } from '@/lib/utils'

export function ImportPreview() {
  const {
    file,
    parsedResult,
    mappings,
    transformResult,
    isImporting,
    setIsImporting,
    setStep,
    setError,
  } = useImportWizardStore()
  const { classify } = useClassify()

  const handleImport = useCallback(async () => {
    if (!transformResult || !parsedResult || !file) return

    setIsImporting(true)
    try {
      const sleepWarnings = validateSleepData(transformResult.sleep)
      const activityWarnings = validateActivityData(transformResult.activities)
      const allWarnings = [...sleepWarnings, ...activityWarnings]

      if (transformResult.sleep.length > 0) {
        await sleepRepository.bulkUpsert(transformResult.sleep)
      }
      if (transformResult.activities.length > 0) {
        await activityRepository.bulkAdd(transformResult.activities)
      }

      await importRepository.save({
        id: crypto.randomUUID(),
        filename: file.name,
        type: file.name.endsWith('.csv') ? 'csv' : 'text',
        importedAt: new Date().toISOString(),
        rowCount: parsedResult.rowCount,
        fieldMappings: toFieldMappings(mappings),
        dateRange: transformResult.dateRange,
      })

      // Reclassify current week
      await classify(getWeekStart())

      setStep('done')
    } catch {
      setError('Import failed. Please try again.')
    } finally {
      setIsImporting(false)
    }
  }, [transformResult, parsedResult, file, mappings, setIsImporting, setStep, setError, classify])

  if (!transformResult) return null

  const sleepWarnings = validateSleepData(transformResult.sleep)
  const activityWarnings = validateActivityData(transformResult.activities)
  const allWarnings = [
    ...transformResult.warnings,
    ...sleepWarnings.map((w) => w.message),
    ...activityWarnings.map((w) => w.message),
  ]

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-stone-800">Preview</h2>
        <p className="text-sm text-stone-500">
          Review what will be imported from {file?.name}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-semibold text-stone-800">
              {transformResult.sleep.length}
            </p>
            <p className="text-xs text-stone-500">Sleep records</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="py-4 text-center">
            <p className="text-2xl font-semibold text-stone-800">
              {transformResult.activities.length}
            </p>
            <p className="text-xs text-stone-500">Activity records</p>
          </CardContent>
        </Card>
      </div>

      {transformResult.dateRange && (
        <p className="text-sm text-stone-500">
          Date range: {transformResult.dateRange.start} to{' '}
          {transformResult.dateRange.end}
        </p>
      )}

      {allWarnings.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-1">
          <p className="text-sm font-medium text-amber-700">Warnings</p>
          {allWarnings.slice(0, 5).map((w, i) => (
            <p key={i} className="text-xs text-amber-600">
              {w}
            </p>
          ))}
          {allWarnings.length > 5 && (
            <p className="text-xs text-amber-500">
              +{allWarnings.length - 5} more
            </p>
          )}
        </div>
      )}

      {transformResult.sleep.length === 0 && transformResult.activities.length === 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">
            No recognizable data found. Check your column mappings and try
            again.
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setStep('mapping')} className="flex-1">
          Back
        </Button>
        <Button
          onClick={handleImport}
          disabled={
            isImporting ||
            (transformResult.sleep.length === 0 && transformResult.activities.length === 0)
          }
          className="flex-1"
        >
          {isImporting ? 'Importing...' : 'Import data'}
        </Button>
      </div>
    </div>
  )
}
