'use client'

import type { WeekRecommendation, SessionSuggestion } from '@/domain/models/week-recommendation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import {
  Dumbbell, PersonStanding, Mountain, Bike, Waves,
  Footprints, TreePine, Leaf, Heart, StretchHorizontal,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const sessionIcons: Record<string, LucideIcon> = {
  training: Dumbbell,
  easy_run: PersonStanding,
  trail: Mountain,
  cycle: Bike,
  mountain_bike: Bike,
  strength: Dumbbell,
  mobility: StretchHorizontal,
  walk: Footprints,
  hike: TreePine,
  restorative: Leaf,
  cardio_other: Heart,
}

function SessionRow({ session }: { session: SessionSuggestion }) {
  const Icon = sessionIcons[session.type] ?? Footprints

  return (
    <div className={cn(
      'flex items-start gap-3 py-3',
      !session.isCore && 'opacity-60'
    )}>
      <div className="w-8 h-8 rounded-lg bg-stone-100 flex items-center justify-center flex-shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-stone-500" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-stone-700">
            {session.label}
          </span>
          {!session.isCore && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4 uppercase tracking-wide">
              bonus
            </Badge>
          )}
        </div>
        <p className="text-xs text-stone-500 mt-0.5">
          {session.durationRange}
          {session.notes && ` · ${session.notes}`}
        </p>
      </div>
    </div>
  )
}

export function RecommendationCard({ recommendation }: { recommendation: WeekRecommendation }) {
  const core = recommendation.sessions.filter((s) => s.isCore)
  const bonus = recommendation.sessions.filter((s) => !s.isCore)

  return (
    <Card className="shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
      <CardContent className="pt-5 space-y-4">
        <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
          Recommended this week
        </h3>

        <div className="divide-y divide-stone-100">
          {core.map((s, i) => (
            <SessionRow key={i} session={s} />
          ))}
        </div>

        {bonus.length > 0 && (
          <div className="border-t border-dashed border-stone-200 pt-3">
            <p className="text-xs text-stone-400 font-medium uppercase tracking-wide mb-1">
              Optional
            </p>
            <div className="divide-y divide-stone-100">
              {bonus.map((s, i) => (
                <SessionRow key={i} session={s} />
              ))}
            </div>
          </div>
        )}

        {recommendation.warnings.length > 0 && (
          <div className="bg-stone-50 rounded-lg p-3 space-y-1.5">
            <p className="text-xs font-medium text-stone-600">Keep in mind</p>
            {recommendation.warnings.map((w, i) => (
              <p key={i} className="text-xs text-stone-500 flex gap-1.5">
                <span className="text-stone-400" aria-hidden="true">—</span>
                {w}
              </p>
            ))}
          </div>
        )}

        {recommendation.principles.length > 0 && (
          <div className="pt-2">
            <p className="text-xs text-stone-400 italic leading-relaxed">
              {recommendation.principles[0]}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
