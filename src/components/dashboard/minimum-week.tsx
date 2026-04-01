'use client'

import type { WeekColor } from '@/domain/models/week-classification'

export function MinimumEffectiveWeek({ color }: { color: WeekColor }) {
  if (color === 'green') return null

  return (
    <div className="bg-stone-50 rounded-xl border border-stone-100 p-4 space-y-3">
      <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
        {color === 'red' ? 'This week\'s base' : 'Minimum effective week'}
      </h3>

      {color === 'orange' && (
        <div className="space-y-2">
          <Row icon="💪" text="1 training session" />
          <Row icon="🏃" text="1 easy run or trail" />
          <Row icon="🚶" text="Daily walks" />
          <Row icon="🧘" text="Optional: short strength or mobility" />
          <p className="text-xs text-stone-400 italic pt-1">
            This is enough. Anything beyond this is bonus, not requirement.
          </p>
        </div>
      )}

      {color === 'red' && (
        <div className="space-y-2">
          <Row icon="🚶" text="Daily walks" />
          <Row icon="🌿" text="1 easy movement session if it refreshes" />
          <p className="text-xs text-stone-400 italic pt-1">
            Rest is the work this week. Next week will be better if you protect this one.
          </p>
        </div>
      )}
    </div>
  )
}

function Row({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-sm" aria-hidden="true">{icon}</span>
      <span className="text-sm text-stone-600">{text}</span>
    </div>
  )
}
