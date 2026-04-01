'use client'

import { Progress } from '@/components/ui/progress'

interface DataCompletenessBarProps {
  value: number
  hasCheckIn: boolean
  hasSleep: boolean
  hasActivities: boolean
}

export function DataCompletenessBar({
  value,
  hasCheckIn,
  hasSleep,
  hasActivities,
}: DataCompletenessBarProps) {
  const missing: string[] = []
  if (!hasCheckIn) missing.push('check-in')
  if (!hasSleep) missing.push('sleep data')
  if (!hasActivities) missing.push('activity data')

  if (missing.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-stone-500 font-medium">
          Data completeness
        </span>
        <span className="text-xs text-stone-400">
          {Math.round(value * 100)}%
        </span>
      </div>
      <Progress value={value * 100} className="h-1.5" />
      <p className="text-xs text-stone-400">
        Add {missing.join(' or ')} to improve accuracy
      </p>
    </div>
  )
}
