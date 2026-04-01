'use client'

import { useEffect, useState, useMemo } from 'react'
import { useSleepData, useActivityData, useWeeklyCheckIn, useClassification, useClassificationHistory } from '@/hooks/use-database'
import { useClassify } from '@/hooks/use-classification'
import { useNavigationStore } from '@/stores/navigation-store'
import { useUIStore } from '@/stores/ui-store'
import { generateRecommendation } from '@/domain/recommendations/recommendation-engine'
import { formatDate, getWeekEndDate } from '@/lib/utils'
import { WeekColorCard, EmptyWeekCard } from './week-color-card'
import { RecommendationCard } from './recommendation-card'
import { ExplainabilitySheet } from './explainability-sheet'
import { DataCompletenessBar } from './data-completeness-bar'
import { WeekChanges } from './week-changes'
import { WeeklyPlanner } from './weekly-planner'
import { MinimumEffectiveWeek } from './minimum-week'
import type { WeekRecommendation } from '@/domain/models/week-recommendation'
import type { WeekClassification } from '@/domain/models/week-classification'

export function DashboardView() {
  const { currentWeekStart, setActiveTab } = useNavigationStore()
  const { isExplainabilityOpen, setExplainabilityOpen } = useUIStore()
  const { classify } = useClassify()

  const sleep = useSleepData(currentWeekStart)
  const activities = useActivityData(currentWeekStart)
  const checkIn = useWeeklyCheckIn(currentWeekStart)
  const classification = useClassification(currentWeekStart)
  const history = useClassificationHistory(4)

  const [recommendation, setRecommendation] = useState<WeekRecommendation | null>(null)

  const previousWeek: WeekClassification | null = useMemo(() => {
    if (!history || history.length < 2) return null
    const sorted = [...history].sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    return sorted[1] ?? null
  }, [history])

  // Reclassify when data changes
  useEffect(() => {
    if (sleep === undefined || activities === undefined || checkIn === undefined) return

    const hasAnyData = (sleep && sleep.length > 0) || (activities && activities.length > 0) || checkIn !== null
    if (hasAnyData) {
      classify(currentWeekStart).then(({ recommendation: rec }) => {
        setRecommendation(rec)
      })
    }
  }, [sleep, activities, checkIn, currentWeekStart, classify])

  // Derive recommendation from classification
  useEffect(() => {
    if (classification && classification !== undefined) {
      setRecommendation(generateRecommendation(currentWeekStart, classification.color))
    }
  }, [classification, currentWeekStart])

  const weekEnd = getWeekEndDate(currentWeekStart)
  const hasData = classification && classification !== null

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-stone-800">This week</h1>
        <p className="text-sm text-stone-500">
          {formatDate(currentWeekStart)} – {formatDate(weekEnd)}
        </p>
      </div>

      {hasData ? (
        <div className="space-y-5 lg:grid lg:grid-cols-2 lg:gap-6 lg:space-y-0">
          {/* Left column on desktop */}
          <div className="space-y-5">
            <WeekColorCard
              classification={classification}
              onTapExplain={() => setExplainabilityOpen(true)}
            />

            <DataCompletenessBar
              value={classification.dataCompleteness}
              hasCheckIn={checkIn !== null && checkIn !== undefined}
              hasSleep={!!sleep && sleep.length > 0}
              hasActivities={!!activities && activities.length > 0}
            />

            <WeekChanges current={classification} previous={previousWeek} />

            {recommendation && (
              <WeeklyPlanner weekStart={currentWeekStart} recommendation={recommendation} />
            )}
          </div>

          {/* Right column on desktop */}
          <div className="space-y-5">
            {recommendation && <RecommendationCard recommendation={recommendation} />}

            <MinimumEffectiveWeek color={classification.color} />
          </div>
        </div>
      ) : (
        <EmptyWeekCard
          onCheckIn={() => setActiveTab('check-in')}
          onImport={() => setActiveTab('import')}
        />
      )}

      <ExplainabilitySheet
        open={isExplainabilityOpen}
        onOpenChange={setExplainabilityOpen}
        classification={classification ?? null}
        recommendation={recommendation}
        previousWeek={previousWeek}
      />
    </div>
  )
}
