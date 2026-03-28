import { db } from '../database'
import type { ImportedSource } from '@/domain/models/imported-source'

export const importRepository = {
  async save(data: ImportedSource): Promise<void> {
    await db.importedSources.put(data)
  },

  async getAll(): Promise<ImportedSource[]> {
    return db.importedSources.orderBy('importedAt').reverse().toArray()
  },

  async delete(id: string): Promise<void> {
    await db.importedSources.delete(id)
  },
}
