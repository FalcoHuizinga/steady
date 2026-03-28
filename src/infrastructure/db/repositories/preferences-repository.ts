import { db } from '../database'
import type { UserPreferences } from '@/domain/models/user-preferences'
import { DEFAULT_PREFERENCES } from '@/domain/models/user-preferences'

const KEY = 'default'

export const preferencesRepository = {
  async get(): Promise<UserPreferences> {
    const row = await db.userPreferences.get(KEY)
    if (!row) return DEFAULT_PREFERENCES
    const { key: _, ...prefs } = row
    return prefs as UserPreferences
  },

  async save(prefs: Partial<UserPreferences>): Promise<void> {
    const current = await this.get()
    await db.userPreferences.put({ key: KEY, ...current, ...prefs })
  },
}
