'use client'

import type { WeekRecommendation, SessionSuggestion } from '@/domain/models/week-recommendation'
import { getWeekDates } from '@/lib/utils'
import { cn } from '@/lib/utils'
import {
  Dumbbell, PersonStanding, Mountain, Bike,
  Footprints, TreePine, Leaf, Heart, StretchHorizontal,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const sessionIconMap: Record<string, LucideIcon> = {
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

interface WeeklyPlannerProps {
  weekStart: string
  recommendation: WeekRecommendation
}

function suggestPlacement(recommendation: WeekRecommendation): (SessionSuggestion | null)[] {
  const plan: (SessionSuggestion | null)[] = [null, null, null, null, null, null, null]
  const sessions = recommendation.sessions.filter((s) => s.type !== 'walk')

  if (recommendation.color === 'red') {
    const restorative = sessions.find((s) => s.type === 'restorative')
    if (restorative) plan[2] = restorative
    const mobility = sessions.find((s) => s.type === 'mobility')
    if (mobility) plan[5] = mobility
    return plan
  }

  if (recommendation.color === 'orange') {
    const training = sessions.find((s) => s.type === 'training')
    const easy = sessions.find((s) => s.type === 'easy_run' || s.type === 'trail')
    const mobility = sessions.find((s) => s.type === 'mobility' || s.type === 'strength')
    if (training) plan[1] = training
    if (easy) plan[3] = easy
    if (mobility) plan[5] = mobility
    return plan
  }

  const core = sessions.filter((s) => s.isCore && s.type !== 'walk')
  const bonus = sessions.filter((s) => !s.isCore)

  if (core[0]) plan[0] = core[0]
  if (core[2]) plan[2] = core[2]
  if (core[1]) plan[3] = core[1]
  if (bonus[0]) plan[5] = bonus[0]

  return plan
}

export function WeeklyPlanner({ weekStart, recommendation }: WeeklyPlannerProps) {
  const dates = getWeekDates(weekStart)
  const plan = suggestPlacement(recommendation)
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
        Week at a glance
      </h3>
      <div className="grid grid-cols-7 gap-1.5">
        {dayNames.map((day, i) => {
          const session = plan[i]
          const isToday = dates[i] === today
          const dateNum = new Date(dates[i] + 'T00:00:00').getDate()
          const Icon = session ? (sessionIconMap[session.type] ?? Footprints) : Footprints

          return (
            <div
              key={i}
              className={cn(
                'flex flex-col items-center rounded-lg py-2 px-1 text-center min-h-[72px]',
                isToday ? 'bg-stone-100 ring-1 ring-stone-300' : 'bg-white'
              )}
            >
              <span className={cn(
                'text-[10px] font-medium',
                isToday ? 'text-stone-800' : 'text-stone-400'
              )}>
                {day}
              </span>
              <span className={cn(
                'text-xs mb-1',
                isToday ? 'text-stone-700 font-medium' : 'text-stone-400'
              )}>
                {dateNum}
              </span>
              <div className="flex flex-col items-center gap-0.5">
                <Icon
                  className={cn(
                    'w-4 h-4',
                    session ? (session.isCore ? 'text-stone-600' : 'text-stone-400') : 'text-stone-300'
                  )}
                />
                {session && (
                  <span className={cn(
                    'text-[9px] leading-tight text-center',
                    session.isCore ? 'text-stone-600' : 'text-stone-400'
                  )}>
                    {session.type === 'training' ? 'Train' :
                     session.type === 'easy_run' ? 'Easy' :
                     session.type === 'trail' ? 'Trail' :
                     session.type === 'mobility' ? 'Flex' :
                     session.type === 'strength' ? 'Str' :
                     session.type === 'restorative' ? 'Rest' :
                     session.type.slice(0, 4)}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-stone-400 text-center flex items-center justify-center gap-1">
        <Footprints className="w-3 h-3" /> = walk day (always included)
      </p>
    </div>
  )
}
