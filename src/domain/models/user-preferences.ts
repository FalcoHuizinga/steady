import { z } from 'zod/v4'

export const UserPreferencesSchema = z.object({
  onboardingCompleted: z.boolean().default(false),
  preferredDataSource: z.enum(['file', 'garmin', 'manual']).default('manual'),
  restingHRBaseline: z.number().min(20).max(200).optional(),
})
export type UserPreferences = z.infer<typeof UserPreferencesSchema>

export const DEFAULT_PREFERENCES: UserPreferences = {
  onboardingCompleted: false,
  preferredDataSource: 'manual',
}
