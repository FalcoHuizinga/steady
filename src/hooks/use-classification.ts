'use client'

import { useCallback } from 'react'
import { classifyWeek } from '@/domain/engine/classify-week'
import { generateRecommendation } from '@/domain/recommendations/recommendation-engine'
import type { WeekData } from '@/domain/engine/types'
import { sleepRepository, activityRepository, checkInRepository, classificationRepository, preferencesRepository } from '@/infrastructure/db'

export function useClassify() {
  const classify = useCallback(async (weekStart: string) => {
    const [sleep, activities, checkIn, prefs] = await Promise.all([
      sleepRepository.getWeekData(weekStart),
      activityRepository.getWeekData(weekStart),
      checkInRepository.getByWeek(weekStart),
      preferencesRepository.get(),
    ])

    const weekData: WeekData = {
      weekStart,
      sleep,
      activities,
      checkIn: checkIn ?? null,
      restingHRBaseline: prefs.restingHRBaseline,
    }

    const classification = classifyWeek(weekData)
    const recommendation = generateRecommendation(weekStart, classification.color)

    await classificationRepository.save(classification)

    return { classification, recommendation }
  }, [])

  return { classify }
}
