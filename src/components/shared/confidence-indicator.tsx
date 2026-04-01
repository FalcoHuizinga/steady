'use client'

import { cn } from '@/lib/utils'

export function ConfidenceIndicator({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  const percentage = Math.round(value * 100)
  const label =
    percentage >= 80 ? 'High confidence'
    : percentage >= 50 ? 'Moderate confidence'
    : percentage >= 20 ? 'Low confidence'
    : 'Very limited data'

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <div className="flex gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={cn(
              'w-1.5 h-4 rounded-full',
              i < Math.ceil(value * 5) ? 'bg-stone-600' : 'bg-stone-200'
            )}
          />
        ))}
      </div>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  )
}
