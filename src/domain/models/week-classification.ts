import { z } from 'zod/v4'

export const WeekColorSchema = z.enum(['green', 'orange', 'red'])
export type WeekColor = z.infer<typeof WeekColorSchema>

export const SignalCategorySchema = z.enum([
  'sleep',
  'subjective',
  'physiological',
  'training',
])
export type SignalCategory = z.infer<typeof SignalCategorySchema>

export const SignalSeveritySchema = z.enum(['green', 'orange', 'red'])
export type SignalSeverity = z.infer<typeof SignalSeveritySchema>

export const SignalResultSchema = z.object({
  ruleId: z.string(),
  triggered: z.boolean(),
  label: z.string(),
  category: SignalCategorySchema,
  severity: SignalSeveritySchema,
})
export type SignalResult = z.infer<typeof SignalResultSchema>

export const WeekClassificationSchema = z.object({
  weekStart: z.iso.date(),
  color: WeekColorSchema,
  confidence: z.number().min(0).max(1),
  signals: z.array(SignalResultSchema),
  reasoning: z.string(),
  dataCompleteness: z.number().min(0).max(1),
})
export type WeekClassification = z.infer<typeof WeekClassificationSchema>
