import type { WeekData } from '@/domain/engine/types'
import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import type { WeeklyCheckIn } from '@/domain/models/weekly-check-in'

const WEEK_START = '2024-03-18'

export function makeSleepDay(
  overrides: Partial<DailySleepMetrics> & { date?: string } = {}
): DailySleepMetrics {
  return {
    date: overrides.date ?? WEEK_START,
    score: 75,
    durationMinutes: 480,
    needMinutes: 480,
    debtMinutes: 0,
    restingHR: 55,
    ...overrides,
  }
}

export function makeWeekSleep(
  overrides: Partial<DailySleepMetrics> = {}
): DailySleepMetrics[] {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date('2024-03-18')
    date.setDate(date.getDate() + i)
    return makeSleepDay({
      date: date.toISOString().split('T')[0],
      ...overrides,
    })
  })
}

export function makeActivity(
  overrides: Partial<DailyActivityMetrics> = {}
): DailyActivityMetrics {
  return {
    date: WEEK_START,
    type: 'run',
    durationMinutes: 45,
    distanceKm: 8,
    avgHR: 145,
    ...overrides,
  }
}

export function makeCheckIn(
  overrides: Partial<WeeklyCheckIn> = {}
): WeeklyCheckIn {
  return {
    weekStart: WEEK_START,
    morningEnergy: 1,
    resistanceToIntensity: 1,
    workPressure: 1,
    lifePressure: 1,
    lingeringFatigue: 1,
    irritability: 1,
    trainingFeltHeavy: false,
    ...overrides,
  }
}

export function makeWeekData(
  overrides: Partial<WeekData> = {}
): WeekData {
  return {
    weekStart: WEEK_START,
    sleep: makeWeekSleep(),
    activities: [
      makeActivity({ date: '2024-03-19', type: 'run' }),
      makeActivity({ date: '2024-03-21', type: 'strength' }),
      makeActivity({ date: '2024-03-23', type: 'trail' }),
    ],
    checkIn: makeCheckIn(),
    ...overrides,
  }
}

export function makeEmptyWeekData(): WeekData {
  return {
    weekStart: WEEK_START,
    sleep: [],
    activities: [],
    checkIn: null,
  }
}

export function makeGreenWeekData(): WeekData {
  return makeWeekData()
}

export function makeOrangeWeekData(): WeekData {
  return makeWeekData({
    sleep: makeWeekSleep({ score: 63, durationMinutes: 420, needMinutes: 480 }),
    checkIn: makeCheckIn({
      morningEnergy: 3,
      resistanceToIntensity: 3,
      workPressure: 3,
      trainingFeltHeavy: true,
    }),
  })
}

export function makeRedWeekData(): WeekData {
  return makeWeekData({
    sleep: makeWeekSleep({
      score: 55,
      durationMinutes: 360,
      needMinutes: 480,
      debtMinutes: 120,
    }),
    checkIn: makeCheckIn({
      morningEnergy: 5,
      resistanceToIntensity: 4,
      workPressure: 4,
      lifePressure: 4,
      lingeringFatigue: 5,
      irritability: 4,
      trainingFeltHeavy: true,
    }),
  })
}
