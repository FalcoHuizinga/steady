'use client'

import type { WeekClassification } from '@/domain/models/week-classification'
import { ConfidenceIndicator } from '@/components/shared/confidence-indicator'
import { cn } from '@/lib/utils'
import { Circle, TriangleAlert, Square, ChevronRight } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const colorStyles: Record<string, {
  bg: string
  border: string
  Icon: LucideIcon
  iconColor: string
  title: string
  subtitle: string
}> = {
  green: {
    bg: 'bg-gradient-to-br from-emerald-100 to-emerald-50',
    border: 'border-emerald-200',
    Icon: Circle,
    iconColor: 'text-emerald-500',
    title: 'Green week',
    subtitle: 'There is margin',
  },
  orange: {
    bg: 'bg-gradient-to-br from-amber-100 to-amber-50',
    border: 'border-amber-200',
    Icon: TriangleAlert,
    iconColor: 'text-amber-500',
    title: 'Orange week',
    subtitle: 'Margin is getting thin',
  },
  red: {
    bg: 'bg-gradient-to-br from-red-100 to-red-50',
    border: 'border-red-200',
    Icon: Square,
    iconColor: 'text-red-500',
    title: 'Red week',
    subtitle: 'Recovery first',
  },
}

interface WeekColorCardProps {
  classification: WeekClassification
  onTapExplain?: () => void
}

export function WeekColorCard({ classification, onTapExplain }: WeekColorCardProps) {
  const style = colorStyles[classification.color]

  return (
    <button
      onClick={onTapExplain}
      className={cn(
        'w-full rounded-2xl border p-6 text-left transition-all hover:shadow-md',
        'shadow-[0_1px_3px_rgba(0,0,0,0.04)]',
        'animate-in fade-in duration-300',
        style.bg,
        style.border
      )}
    >
      <div className="space-y-4">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <style.Icon
                className={cn('w-7 h-7', style.iconColor)}
                fill="currentColor"
                aria-hidden="true"
              />
              <h2 className="text-[28px] lg:text-4xl font-semibold text-stone-800 font-heading">
                {style.title}
              </h2>
            </div>
            <p className="text-stone-600 font-medium">{style.subtitle}</p>
          </div>
        </div>

        <p className="text-[15px] text-stone-600 leading-relaxed">
          {classification.reasoning}
        </p>

        <div className="flex items-center justify-between">
          <ConfidenceIndicator value={classification.confidence} />
          <span className="text-xs text-stone-400 flex items-center gap-1">
            Details <ChevronRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    </button>
  )
}

export function EmptyWeekCard({ onCheckIn, onImport }: { onCheckIn: () => void; onImport: () => void }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-stone-300 p-6 text-center space-y-4">
      <div className="space-y-2">
        <p className="text-lg font-medium text-stone-600 font-heading">No data for this week yet</p>
        <p className="text-sm text-stone-400">
          Complete a check-in or import data to see your week assessment.
        </p>
      </div>
      <div className="flex gap-3 justify-center">
        <button
          onClick={onCheckIn}
          className="px-4 py-2 bg-stone-800 text-white rounded-lg text-sm font-medium hover:bg-stone-700 transition-colors"
        >
          Start check-in
        </button>
        <button
          onClick={onImport}
          className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg text-sm font-medium hover:bg-stone-200 transition-colors"
        >
          Import data
        </button>
      </div>
    </div>
  )
}
