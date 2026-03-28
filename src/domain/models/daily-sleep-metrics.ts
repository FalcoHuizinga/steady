import { z } from 'zod/v4'

export const DailySleepMetricsSchema = z.object({
  date: z.iso.date(),
  score: z.number().min(0).max(100).optional(),
  durationMinutes: z.number().min(0).optional(),
  needMinutes: z.number().min(0).optional(),
  debtMinutes: z.number().optional(),
  restingHR: z.number().min(20).max(200).optional(),
})

export type DailySleepMetrics = z.infer<typeof DailySleepMetricsSchema>
