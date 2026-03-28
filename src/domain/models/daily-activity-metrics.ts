import { z } from 'zod/v4'

export const ActivityTypeSchema = z.enum([
  'run',
  'trail',
  'cycle',
  'mountain_bike',
  'swim',
  'strength',
  'hiit',
  'mobility',
  'walk',
  'hike',
  'cardio_other',
  'other',
])

export type ActivityType = z.infer<typeof ActivityTypeSchema>

export const DailyActivityMetricsSchema = z.object({
  date: z.iso.date(),
  type: ActivityTypeSchema,
  durationMinutes: z.number().min(0).optional(),
  distanceKm: z.number().min(0).optional(),
  steps: z.number().min(0).optional(),
  intensityMinutes: z.number().min(0).optional(),
  calories: z.number().min(0).optional(),
  avgHR: z.number().min(20).max(250).optional(),
  trainingLoad: z.number().min(0).optional(),
})

export type DailyActivityMetrics = z.infer<typeof DailyActivityMetricsSchema>
