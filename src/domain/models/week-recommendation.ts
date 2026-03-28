import { z } from 'zod/v4'
import { WeekColorSchema } from './week-classification'

export const SessionTypeSchema = z.enum([
  'training',
  'easy_run',
  'trail',
  'cycle',
  'mountain_bike',
  'strength',
  'mobility',
  'walk',
  'hike',
  'restorative',
  'cardio_other',
])
export type SessionType = z.infer<typeof SessionTypeSchema>

export const SessionSuggestionSchema = z.object({
  type: SessionTypeSchema,
  label: z.string(),
  durationRange: z.string(),
  notes: z.string().optional(),
  isCore: z.boolean(),
})
export type SessionSuggestion = z.infer<typeof SessionSuggestionSchema>

export const WeekRecommendationSchema = z.object({
  weekStart: z.iso.date(),
  color: WeekColorSchema,
  sessions: z.array(SessionSuggestionSchema),
  warnings: z.array(z.string()),
  substitutions: z.array(z.string()),
  removeFirst: z.array(z.string()),
  principles: z.array(z.string()),
})
export type WeekRecommendation = z.infer<typeof WeekRecommendationSchema>
