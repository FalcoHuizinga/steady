'use client'

import { cn } from '@/lib/utils'

interface LikertInputProps {
  label: string
  lowLabel: string
  highLabel: string
  value: number
  onChange: (value: number) => void
}

export function LikertInput({
  label,
  lowLabel,
  highLabel,
  value,
  onChange,
}: LikertInputProps) {
  return (
    <div className="space-y-3">
      <label className="text-sm font-medium text-stone-700">{label}</label>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              'flex-1 h-11 rounded-lg text-sm font-medium transition-all likert-press',
              value === n
                ? n <= 2
                  ? 'bg-emerald-100 text-emerald-800 ring-2 ring-emerald-400'
                  : n === 3
                    ? 'bg-amber-100 text-amber-800 ring-2 ring-amber-400'
                    : 'bg-red-100 text-red-800 ring-2 ring-red-400'
                : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
            )}
          >
            {n}
          </button>
        ))}
      </div>
      <div className="flex justify-between text-[11px] text-stone-400 px-1">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </div>
  )
}
