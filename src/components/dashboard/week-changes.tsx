'use client'

import type { WeekClassification } from '@/domain/models/week-classification'
import { WeekColorDot } from '@/components/shared/week-color-badge'
import { formatDate, getWeekEndDate } from '@/lib/utils'

interface WeekChangesProps {
  current: WeekClassification
  previous: WeekClassification | null
}

export function WeekChanges({ current, previous }: WeekChangesProps) {
  if (!previous) return null

  const currentTriggered = new Set(
    current.signals.filter((s) => s.triggered).map((s) => s.ruleId)
  )
  const previousTriggered = new Set(
    previous.signals.filter((s) => s.triggered).map((s) => s.ruleId)
  )

  const newSignals = current.signals.filter(
    (s) => s.triggered && !previousTriggered.has(s.ruleId)
  )
  const resolvedSignals = previous.signals.filter(
    (s) => s.triggered && !currentTriggered.has(s.ruleId)
  )
  const persistingSignals = current.signals.filter(
    (s) => s.triggered && previousTriggered.has(s.ruleId)
  )

  const colorChanged = current.color !== previous.color

  if (!colorChanged && newSignals.length === 0 && resolvedSignals.length === 0) {
    return null
  }

  return (
    <div className="space-y-3 bg-white rounded-xl border border-stone-100 p-4">
      <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
        What changed from last week
      </h3>

      {colorChanged && (
        <div className="flex items-center gap-2 text-sm text-stone-600">
          <WeekColorDot color={previous.color} className="w-3 h-3" />
          <span className="capitalize">{previous.color}</span>
          <span className="text-stone-300">→</span>
          <WeekColorDot color={current.color} className="w-3 h-3" />
          <span className="capitalize font-medium">{current.color}</span>
          <span className="text-xs text-stone-400 ml-1">
            ({formatDate(previous.weekStart)} – {formatDate(getWeekEndDate(previous.weekStart))})
          </span>
        </div>
      )}

      {newSignals.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-stone-400 font-medium">New this week</p>
          {newSignals.map((s) => (
            <p key={s.ruleId} className="text-sm text-stone-600 flex gap-2">
              <span className="text-amber-500" aria-hidden="true">+</span>
              {s.label}
            </p>
          ))}
        </div>
      )}

      {resolvedSignals.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-stone-400 font-medium">Resolved</p>
          {resolvedSignals.map((s) => (
            <p key={s.ruleId} className="text-sm text-stone-500 flex gap-2">
              <span className="text-emerald-500" aria-hidden="true">-</span>
              <span className="line-through">{s.label}</span>
            </p>
          ))}
        </div>
      )}

      {persistingSignals.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-stone-400 font-medium">Still active</p>
          {persistingSignals.map((s) => (
            <p key={s.ruleId} className="text-sm text-stone-500 flex gap-2">
              <span className="text-stone-400" aria-hidden="true">=</span>
              {s.label}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}
