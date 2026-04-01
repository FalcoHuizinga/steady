'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { WeekClassification, SignalResult } from '@/domain/models/week-classification'
import type { WeekRecommendation } from '@/domain/models/week-recommendation'
import { WeekColorBadge, WeekColorDot } from '@/components/shared/week-color-badge'
import { formatDate, getWeekEndDate } from '@/lib/utils'
import { cn } from '@/lib/utils'

function SignalRow({ signal }: { signal: SignalResult }) {
  const severityStyles = {
    green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    orange: 'bg-amber-50 text-amber-700 border-amber-200',
    red: 'bg-red-50 text-red-700 border-red-200',
  }

  const severityIcons = { green: '●', orange: '▲', red: '■' }

  return (
    <div
      className={cn(
        'flex items-start gap-3 p-3 rounded-lg border',
        signal.triggered ? severityStyles[signal.severity] : 'bg-stone-50 text-stone-500 border-stone-100'
      )}
    >
      <span className="text-sm mt-0.5" aria-hidden="true">
        {signal.triggered ? severityIcons[signal.severity] : '○'}
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm leading-relaxed">{signal.label}</p>
        <p className="text-xs opacity-70 mt-0.5 capitalize">{signal.category}</p>
      </div>
    </div>
  )
}

interface ExplainabilitySheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  classification: WeekClassification | null
  recommendation: WeekRecommendation | null
  previousWeek?: WeekClassification | null
}

export function ExplainabilitySheet({
  open,
  onOpenChange,
  classification,
  recommendation,
  previousWeek,
}: ExplainabilitySheetProps) {
  if (!classification) return null

  const triggered = classification.signals.filter((s) => s.triggered)
  const notTriggered = classification.signals.filter((s) => !s.triggered)

  // Week-over-week comparison
  const prevTriggeredIds = new Set(
    previousWeek?.signals.filter((s) => s.triggered).map((s) => s.ruleId) ?? []
  )
  const newSignals = triggered.filter((s) => !prevTriggeredIds.has(s.ruleId))
  const resolvedSignals = previousWeek
    ? previousWeek.signals.filter((s) => s.triggered && !triggered.some((t) => t.ruleId === s.ruleId))
    : []

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto rounded-t-2xl">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="flex items-center gap-3">
            Why this week is
            <WeekColorBadge color={classification.color} size="sm" />
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 pb-8">
          {/* What changed from last week */}
          {previousWeek && (newSignals.length > 0 || resolvedSignals.length > 0 || classification.color !== previousWeek.color) && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                What changed from last week
              </h4>
              <div className="bg-stone-50 rounded-lg p-4 space-y-2">
                {classification.color !== previousWeek.color && (
                  <div className="flex items-center gap-2 text-sm text-stone-600 pb-1">
                    <WeekColorDot color={previousWeek.color} className="w-2.5 h-2.5" />
                    <span className="capitalize">{previousWeek.color}</span>
                    <span className="text-stone-300">→</span>
                    <WeekColorDot color={classification.color} className="w-2.5 h-2.5" />
                    <span className="capitalize font-medium">{classification.color}</span>
                  </div>
                )}
                {newSignals.map((s) => (
                  <p key={s.ruleId} className="text-sm text-stone-600 flex gap-2">
                    <span className="text-amber-500">+</span>
                    {s.label}
                  </p>
                ))}
                {resolvedSignals.map((s) => (
                  <p key={s.ruleId} className="text-sm text-stone-500 flex gap-2">
                    <span className="text-emerald-500">-</span>
                    <span className="line-through">{s.label}</span>
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Triggered signals */}
          {triggered.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Active signals ({triggered.length})
              </h4>
              <div className="space-y-2">
                {triggered.map((s) => (
                  <SignalRow key={s.ruleId} signal={s} />
                ))}
              </div>
            </div>
          )}

          {/* OK signals */}
          {notTriggered.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Looking OK ({notTriggered.length})
              </h4>
              <div className="space-y-2">
                {notTriggered.map((s) => (
                  <SignalRow key={s.ruleId} signal={s} />
                ))}
              </div>
            </div>
          )}

          {/* What to remove first (orange/red) */}
          {recommendation && recommendation.removeFirst.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                What to remove first
              </h4>
              <div className="bg-stone-50 rounded-lg p-4 space-y-2">
                {recommendation.removeFirst.map((item, i) => (
                  <p key={i} className="text-sm text-stone-600 flex gap-2">
                    <span className="text-stone-400" aria-hidden="true">→</span>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Substitutions */}
          {recommendation && recommendation.substitutions.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
                Good substitutions
              </h4>
              <div className="bg-stone-50 rounded-lg p-4 space-y-2">
                {recommendation.substitutions.map((item, i) => (
                  <p key={i} className="text-sm text-stone-600 flex gap-2">
                    <span className="text-stone-400" aria-hidden="true">↔</span>
                    {item}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Data completeness note */}
          {classification.dataCompleteness < 0.7 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-700">
                This assessment is based on{' '}
                {Math.round(classification.dataCompleteness * 100)}% of
                possible data. Adding more data (check-in, sleep, activities)
                will improve accuracy.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
