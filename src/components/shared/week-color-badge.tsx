'use client'

import type { WeekColor } from '@/domain/models/week-classification'
import { cn } from '@/lib/utils'
import { Circle, TriangleAlert, Square } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const colorConfig: Record<WeekColor, { bg: string; text: string; label: string; Icon: LucideIcon }> = {
  green: {
    bg: 'bg-emerald-50 border-emerald-200',
    text: 'text-emerald-700',
    label: 'Green — there is margin',
    Icon: Circle,
  },
  orange: {
    bg: 'bg-amber-50 border-amber-200',
    text: 'text-amber-700',
    label: 'Orange — margin is thin',
    Icon: TriangleAlert,
  },
  red: {
    bg: 'bg-red-50 border-red-200',
    text: 'text-red-700',
    label: 'Red — recovery first',
    Icon: Square,
  },
}

export function WeekColorBadge({
  color,
  size = 'md',
  className,
}: {
  color: WeekColor
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const config = colorConfig[color]
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
    lg: 'text-base px-4 py-1.5',
  }
  const iconSizes = { sm: 'w-3 h-3', md: 'w-3.5 h-3.5', lg: 'w-4 h-4' }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        config.bg,
        config.text,
        sizeClasses[size],
        className
      )}
    >
      <config.Icon className={iconSizes[size]} fill="currentColor" aria-hidden="true" />
      {config.label}
    </span>
  )
}

export function WeekColorDot({ color, className }: { color: WeekColor; className?: string }) {
  const dotColors: Record<WeekColor, string> = {
    green: 'bg-emerald-500',
    orange: 'bg-amber-500',
    red: 'bg-red-500',
  }

  return (
    <span
      className={cn('inline-block w-3 h-3 rounded-full', dotColors[color], className)}
      aria-label={`Week color: ${color}`}
    />
  )
}
