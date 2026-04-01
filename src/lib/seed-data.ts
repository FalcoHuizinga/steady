import type { DailySleepMetrics } from '@/domain/models/daily-sleep-metrics'
import type { DailyActivityMetrics } from '@/domain/models/daily-activity-metrics'
import type { WeeklyCheckIn } from '@/domain/models/weekly-check-in'
import { getWeekStart } from './utils'

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

function weekStartDaysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return getWeekStart(d)
}

export function generateSeedSleep(): DailySleepMetrics[] {
  // 4 weeks of sleep data with a realistic pattern:
  // Week 1 (3 weeks ago): good sleep
  // Week 2 (2 weeks ago): declining
  // Week 3 (last week): poor
  // Week 4 (this week): partial recovery
  const patterns = [
    // 3 weeks ago — green week
    { offset: 27, score: 79, duration: 475, need: 480, debt: 5, rhr: 53 },
    { offset: 26, score: 82, duration: 490, need: 480, debt: 0, rhr: 52 },
    { offset: 25, score: 75, duration: 460, need: 480, debt: 20, rhr: 54 },
    { offset: 24, score: 80, duration: 485, need: 480, debt: 0, rhr: 53 },
    { offset: 23, score: 77, duration: 470, need: 480, debt: 10, rhr: 54 },
    { offset: 22, score: 84, duration: 500, need: 480, debt: 0, rhr: 51 },
    { offset: 21, score: 78, duration: 475, need: 480, debt: 5, rhr: 53 },
    // 2 weeks ago — orange week
    { offset: 20, score: 68, duration: 430, need: 480, debt: 50, rhr: 56 },
    { offset: 19, score: 64, duration: 410, need: 480, debt: 70, rhr: 57 },
    { offset: 18, score: 71, duration: 450, need: 480, debt: 30, rhr: 55 },
    { offset: 17, score: 63, duration: 400, need: 480, debt: 80, rhr: 58 },
    { offset: 16, score: 66, duration: 420, need: 480, debt: 60, rhr: 57 },
    { offset: 15, score: 69, duration: 440, need: 480, debt: 40, rhr: 56 },
    { offset: 14, score: 65, duration: 415, need: 480, debt: 65, rhr: 57 },
    // Last week — red week
    { offset: 13, score: 58, duration: 380, need: 480, debt: 100, rhr: 60 },
    { offset: 12, score: 55, duration: 360, need: 480, debt: 120, rhr: 61 },
    { offset: 11, score: 60, duration: 390, need: 480, debt: 90, rhr: 59 },
    { offset: 10, score: 53, duration: 350, need: 480, debt: 130, rhr: 62 },
    { offset: 9, score: 57, duration: 370, need: 480, debt: 110, rhr: 61 },
    { offset: 8, score: 59, duration: 385, need: 480, debt: 95, rhr: 60 },
    { offset: 7, score: 56, duration: 365, need: 480, debt: 115, rhr: 61 },
    // This week (partial) — recovering
    { offset: 6, score: 67, duration: 440, need: 480, debt: 40, rhr: 57 },
    { offset: 5, score: 70, duration: 455, need: 480, debt: 25, rhr: 56 },
    { offset: 4, score: 72, duration: 465, need: 480, debt: 15, rhr: 55 },
    { offset: 3, score: 69, duration: 445, need: 480, debt: 35, rhr: 56 },
  ]

  return patterns.map((p) => ({
    date: daysAgo(p.offset),
    score: p.score,
    durationMinutes: p.duration,
    needMinutes: p.need,
    debtMinutes: p.debt,
    restingHR: p.rhr,
  }))
}

export function generateSeedActivities(): DailyActivityMetrics[] {
  return [
    // 3 weeks ago
    { date: daysAgo(26), type: 'run', durationMinutes: 45, distanceKm: 8.2, avgHR: 148 },
    { date: daysAgo(25), type: 'strength', durationMinutes: 50, avgHR: 125 },
    { date: daysAgo(24), type: 'walk', durationMinutes: 35, distanceKm: 3.1, steps: 4200 },
    { date: daysAgo(23), type: 'trail', durationMinutes: 55, distanceKm: 9.5, avgHR: 142 },
    { date: daysAgo(22), type: 'walk', durationMinutes: 40, distanceKm: 3.5, steps: 4800 },
    { date: daysAgo(21), type: 'cycle', durationMinutes: 60, distanceKm: 22, avgHR: 138 },
    // 2 weeks ago
    { date: daysAgo(19), type: 'run', durationMinutes: 40, distanceKm: 7.0, avgHR: 150 },
    { date: daysAgo(17), type: 'strength', durationMinutes: 45, avgHR: 120 },
    { date: daysAgo(15), type: 'walk', durationMinutes: 30, distanceKm: 2.8, steps: 3800 },
    // Last week — very little
    { date: daysAgo(12), type: 'walk', durationMinutes: 30, distanceKm: 2.5, steps: 3400 },
    { date: daysAgo(10), type: 'walk', durationMinutes: 25, distanceKm: 2.2, steps: 3000 },
    { date: daysAgo(8), type: 'mobility', durationMinutes: 20 },
    // This week
    { date: daysAgo(5), type: 'walk', durationMinutes: 40, distanceKm: 3.5, steps: 4800 },
    { date: daysAgo(4), type: 'run', durationMinutes: 30, distanceKm: 5.0, avgHR: 142 },
    { date: daysAgo(3), type: 'walk', durationMinutes: 35, distanceKm: 3.0, steps: 4200 },
  ]
}

export function generateSeedCheckIns(): WeeklyCheckIn[] {
  return [
    {
      weekStart: weekStartDaysAgo(27),
      morningEnergy: 1,
      resistanceToIntensity: 1,
      workPressure: 2,
      lifePressure: 2,
      lingeringFatigue: 1,
      irritability: 1,
      trainingFeltHeavy: false,
      notes: 'Good week. Felt rested and ready.',
    },
    {
      weekStart: weekStartDaysAgo(20),
      morningEnergy: 3,
      resistanceToIntensity: 3,
      workPressure: 4,
      lifePressure: 3,
      lingeringFatigue: 3,
      irritability: 2,
      trainingFeltHeavy: true,
      notes: 'Busy at work. Sleep suffering. Training felt harder than it should.',
    },
    {
      weekStart: weekStartDaysAgo(13),
      morningEnergy: 5,
      resistanceToIntensity: 4,
      workPressure: 4,
      lifePressure: 4,
      lingeringFatigue: 5,
      irritability: 4,
      trainingFeltHeavy: true,
      notes: 'Completely drained. Need to pull back.',
    },
  ]
}
