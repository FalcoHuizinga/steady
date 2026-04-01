'use client'

import { useState } from 'react'
import { useClassificationHistory } from '@/hooks/use-database'
import { WeekColorDot } from '@/components/shared/week-color-badge'
import { ConfidenceIndicator } from '@/components/shared/confidence-indicator'
import { TrendChart } from './trend-chart'
import { MetricSelector, type TrendMetric } from './metric-selector'
import { EditCheckInSheet } from './edit-checkin-sheet'
import { formatDate, getWeekEndDate } from '@/lib/utils'

export function ColorTimeline() {
  const history = useClassificationHistory(24)
  const [selectedMetric, setSelectedMetric] = useState<TrendMetric>('color')
  const [editingWeek, setEditingWeek] = useState<string | null>(null)

  if (!history || history.length === 0) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-stone-800">History</h2>
        <div className="text-center py-12">
          <p className="text-stone-400">No history yet.</p>
          <p className="text-sm text-stone-400 mt-1">
            Complete a check-in or import data to see your weekly timeline.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-stone-800">History</h2>

      {/* Trend chart */}
      <div className="space-y-3">
        <MetricSelector selected={selectedMetric} onSelect={setSelectedMetric} />
        <TrendChart history={history} metric={selectedMetric} />
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
          Weekly timeline
        </h3>
        {history.map((c) => (
          <button
            key={c.weekStart}
            onClick={() => setEditingWeek(c.weekStart)}
            className="w-full flex items-center gap-4 p-4 bg-white rounded-xl border border-stone-100 hover:border-stone-200 transition-colors text-left"
          >
            <WeekColorDot color={c.color} className="w-4 h-4 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-stone-700">
                {formatDate(c.weekStart)} – {formatDate(getWeekEndDate(c.weekStart))}
              </p>
              <p className="text-xs text-stone-500 truncate mt-0.5">
                {c.reasoning.slice(0, 80)}
                {c.reasoning.length > 80 ? '...' : ''}
              </p>
            </div>
            <ConfidenceIndicator value={c.confidence} />
          </button>
        ))}
      </div>

      <EditCheckInSheet
        weekStart={editingWeek}
        onClose={() => setEditingWeek(null)}
      />
    </div>
  )
}
