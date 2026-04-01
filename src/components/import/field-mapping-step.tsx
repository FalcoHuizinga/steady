'use client'

import { useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useImportWizardStore } from '@/stores/import-wizard-store'
import { KNOWN_FIELDS } from '@/domain/parsers/known-fields'
import { transformRows } from '@/domain/parsers/row-transformer'
import { toFieldMappings } from '@/domain/parsers/field-mapping'
import type { DetectedMapping } from '@/domain/parsers/field-mapping'
import { cn } from '@/lib/utils'

export function FieldMappingStep() {
  const { parsedResult, mappings, setMappings, setTransformResult, setStep } =
    useImportWizardStore()

  const updateMapping = useCallback(
    (index: number, targetKey: string | null) => {
      const next = [...mappings]
      if (targetKey === null || targetKey === '') {
        next[index] = { ...next[index], targetField: null, confidence: 'none', score: 0 }
      } else {
        const field = KNOWN_FIELDS.find((f) => f.key === targetKey) ?? null
        next[index] = { ...next[index], targetField: field, confidence: 'manual', score: 1 }
      }
      setMappings(next)
    },
    [mappings, setMappings]
  )

  const handleContinue = useCallback(() => {
    if (!parsedResult) return
    const fieldMappings = toFieldMappings(mappings)
    const result = transformRows(parsedResult.rows, fieldMappings)
    setTransformResult(result)
    setStep('preview')
  }, [parsedResult, mappings, setTransformResult, setStep])

  if (!parsedResult) return null

  const activeMappings = mappings.filter(
    (m) => m.targetField != null && m.confidence !== 'none'
  )
  const hasDateMapping = activeMappings.some((m) => m.targetField?.key === 'date')

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-stone-800">Map columns</h2>
        <p className="text-sm text-stone-500">
          {parsedResult.rowCount} rows found. Confirm how columns match to
          known fields.
        </p>
      </div>

      <div className="space-y-3">
        {mappings.map((m, i) => (
          <MappingRow
            key={i}
            mapping={m}
            usedTargets={new Set(
              mappings
                .filter((mm, ii) => ii !== i && mm.targetField)
                .map((mm) => mm.targetField!.key)
            )}
            onChange={(targetKey) => updateMapping(i, targetKey)}
          />
        ))}
      </div>

      {!hasDateMapping && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-sm text-amber-700">
            A date column is required. Please map one of the columns to
            &ldquo;Date&rdquo;.
          </p>
        </div>
      )}

      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => setStep('upload')}
          className="flex-1"
        >
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!hasDateMapping}
          className="flex-1"
        >
          Preview import
        </Button>
      </div>
    </div>
  )
}

function MappingRow({
  mapping,
  usedTargets,
  onChange,
}: {
  mapping: DetectedMapping
  usedTargets: Set<string>
  onChange: (targetKey: string | null) => void
}) {
  const confidenceColors = {
    auto: 'border-emerald-300 bg-emerald-50',
    suggested: 'border-amber-300 bg-amber-50',
    manual: 'border-blue-300 bg-blue-50',
    none: 'border-stone-200 bg-white',
  }

  return (
    <Card className={cn('border', confidenceColors[mapping.confidence])}>
      <CardContent className="py-3 px-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-stone-700 truncate">
              {mapping.sourceColumn}
            </p>
            <p className="text-[10px] text-stone-400 uppercase tracking-wide">
              {mapping.confidence === 'auto'
                ? 'Auto-detected'
                : mapping.confidence === 'suggested'
                  ? 'Suggested'
                  : mapping.confidence === 'manual'
                    ? 'Manual'
                    : 'Not mapped'}
            </p>
          </div>
          <span className="text-stone-300 text-sm" aria-hidden="true">→</span>
          <select
            value={mapping.targetField?.key ?? ''}
            onChange={(e) => onChange(e.target.value || null)}
            className="text-sm bg-transparent border border-stone-200 rounded-md px-2 py-1.5 text-stone-700 max-w-[140px]"
          >
            <option value="">Skip</option>
            {KNOWN_FIELDS.filter(
              (f) =>
                !usedTargets.has(f.key) || f.key === mapping.targetField?.key
            ).map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </div>
      </CardContent>
    </Card>
  )
}
