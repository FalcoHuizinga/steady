'use client'

import { cn } from '@/lib/utils'

export type TrendMetric = 'color' | 'sleepScore' | 'confidence'

const metrics: { id: TrendMetric; label: string }[] = [
  { id: 'color', label: 'Week color' },
  { id: 'sleepScore', label: 'Sleep score' },
  { id: 'confidence', label: 'Data coverage' },
]

export function MetricSelector({
  selected,
  onSelect,
}: {
  selected: TrendMetric
  onSelect: (m: TrendMetric) => void
}) {
  return (
    <div className="flex gap-2">
      {metrics.map((m) => (
        <button
          key={m.id}
          onClick={() => onSelect(m.id)}
          className={cn(
            'px-3 py-1.5 rounded-full text-xs font-medium transition-colors',
            selected === m.id
              ? 'bg-stone-800 text-white'
              : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
          )}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}
