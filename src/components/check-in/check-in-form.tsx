'use client'

import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { LikertInput } from './likert-input'
import { CHECKIN_QUESTIONS, type WeeklyCheckIn, type LikertField } from '@/domain/models/weekly-check-in'
import { checkInRepository } from '@/infrastructure/db'
import { useClassify } from '@/hooks/use-classification'
import { getWeekStart, formatDate, getWeekEndDate } from '@/lib/utils'

const BODY_FIELDS: LikertField[] = ['morningEnergy', 'resistanceToIntensity', 'lingeringFatigue']
const LIFE_FIELDS: LikertField[] = ['workPressure', 'lifePressure', 'irritability']

interface CheckInFormProps {
  weekStart?: string
  existingCheckIn?: WeeklyCheckIn | null
  onComplete?: () => void
}

export function CheckInForm({ weekStart, existingCheckIn, onComplete }: CheckInFormProps) {
  const currentWeekStart = weekStart ?? getWeekStart()
  const { classify } = useClassify()

  const [values, setValues] = useState<Record<LikertField, number>>({
    morningEnergy: existingCheckIn?.morningEnergy ?? 2,
    resistanceToIntensity: existingCheckIn?.resistanceToIntensity ?? 2,
    workPressure: existingCheckIn?.workPressure ?? 2,
    lifePressure: existingCheckIn?.lifePressure ?? 2,
    lingeringFatigue: existingCheckIn?.lingeringFatigue ?? 2,
    irritability: existingCheckIn?.irritability ?? 2,
  })
  const [trainingFeltHeavy, setTrainingFeltHeavy] = useState(
    existingCheckIn?.trainingFeltHeavy ?? false
  )
  const [notes, setNotes] = useState(existingCheckIn?.notes ?? '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = useCallback(async () => {
    setSaving(true)
    const checkIn: WeeklyCheckIn = {
      weekStart: currentWeekStart,
      ...values,
      trainingFeltHeavy,
      notes: notes.trim() || undefined,
    }

    await checkInRepository.upsert(checkIn)
    await classify(currentWeekStart)
    setSaving(false)
    onComplete?.()
  }, [values, trainingFeltHeavy, notes, currentWeekStart, classify, onComplete])

  const questionsByField = Object.fromEntries(
    CHECKIN_QUESTIONS.map((q) => [q.field, q])
  )

  return (
    <div className="space-y-6 pb-24">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-stone-800 font-heading">Weekly check-in</h2>
        <p className="text-sm text-stone-500">
          Week of {formatDate(currentWeekStart)} – {formatDate(getWeekEndDate(currentWeekStart))}
        </p>
      </div>

      <p className="text-sm text-stone-500 leading-relaxed">
        Not everything shows in device data. Rate how this week feels — 1 is
        good, 5 means high concern.
      </p>

      {/* Body & Recovery section */}
      <div className="space-y-5">
        <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide">Body & Recovery</h3>
        {BODY_FIELDS.map((field) => {
          const q = questionsByField[field]
          return (
            <LikertInput
              key={field}
              label={q.label}
              lowLabel={q.lowLabel}
              highLabel={q.highLabel}
              value={values[field]}
              onChange={(v) => setValues((prev) => ({ ...prev, [field]: v }))}
            />
          )
        })}
      </div>

      {/* Life & Pressure section */}
      <div className="space-y-5">
        <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide">Life & Pressure</h3>
        {LIFE_FIELDS.map((field) => {
          const q = questionsByField[field]
          return (
            <LikertInput
              key={field}
              label={q.label}
              lowLabel={q.lowLabel}
              highLabel={q.highLabel}
              value={values[field]}
              onChange={(v) => setValues((prev) => ({ ...prev, [field]: v }))}
            />
          )
        })}
      </div>

      {/* Training section */}
      <div className="space-y-5">
        <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide">Training</h3>
        <Card>
          <CardContent className="pt-5">
            <div className="space-y-3">
              <label className="text-sm font-medium text-stone-700">
                Did normal training feel unusually heavy?
              </label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setTrainingFeltHeavy(false)}
                  className={`flex-1 h-11 rounded-lg text-sm font-medium transition-all likert-press ${
                    !trainingFeltHeavy
                      ? 'bg-stone-800 text-white'
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  No, felt normal
                </button>
                <button
                  type="button"
                  onClick={() => setTrainingFeltHeavy(true)}
                  className={`flex-1 h-11 rounded-lg text-sm font-medium transition-all likert-press ${
                    trainingFeltHeavy
                      ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-400'
                      : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
                  }`}
                >
                  Yes, felt heavy
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-stone-700">
          Notes <span className="text-stone-400 font-normal">(optional)</span>
        </label>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Anything else about this week..."
          rows={3}
          className="resize-none"
        />
      </div>

      {/* Sticky save bar */}
      <div className="fixed bottom-14 left-0 right-0 bg-white/95 backdrop-blur-sm border-t border-stone-200 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] z-40">
        <div className="max-w-5xl mx-auto">
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="w-full"
            size="lg"
          >
            {saving ? 'Saving...' : existingCheckIn ? 'Update check-in' : 'Save check-in'}
          </Button>
        </div>
      </div>
    </div>
  )
}
