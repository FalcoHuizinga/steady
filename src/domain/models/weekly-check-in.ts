import { z } from 'zod/v4'

// Likert scale: 1 = good/low concern, 5 = bad/high concern
const LikertScale = z.number().int().min(1).max(5)

export const WeeklyCheckInSchema = z.object({
  weekStart: z.iso.date(),
  morningEnergy: LikertScale,
  resistanceToIntensity: LikertScale,
  workPressure: LikertScale,
  lifePressure: LikertScale,
  lingeringFatigue: LikertScale,
  irritability: LikertScale,
  trainingFeltHeavy: z.boolean(),
  notes: z.string().optional(),
})

export type WeeklyCheckIn = z.infer<typeof WeeklyCheckInSchema>

export const CHECKIN_QUESTIONS = [
  {
    field: 'morningEnergy' as const,
    label: 'Morning energy this week',
    lowLabel: 'Fresh & rested',
    highLabel: 'Heavy & flat',
  },
  {
    field: 'resistanceToIntensity' as const,
    label: 'Resistance to intensity',
    lowLabel: 'Ready to push',
    highLabel: 'Avoiding effort',
  },
  {
    field: 'workPressure' as const,
    label: 'Work pressure',
    lowLabel: 'Manageable',
    highLabel: 'Draining',
  },
  {
    field: 'lifePressure' as const,
    label: 'Family / life pressure',
    lowLabel: 'Manageable',
    highLabel: 'Overwhelming',
  },
  {
    field: 'lingeringFatigue' as const,
    label: 'Lingering fatigue from previous week',
    lowLabel: 'Fully recovered',
    highLabel: 'Still carrying it',
  },
  {
    field: 'irritability' as const,
    label: 'Irritability / restlessness',
    lowLabel: 'Calm & balanced',
    highLabel: 'On edge',
  },
] as const

export type LikertField = (typeof CHECKIN_QUESTIONS)[number]['field']
