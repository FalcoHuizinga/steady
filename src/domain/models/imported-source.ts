import { z } from 'zod/v4'

export const FieldMappingSchema = z.object({
  sourceColumn: z.string(),
  targetField: z.string(),
  confidence: z.enum(['auto', 'manual', 'suggested']),
})
export type FieldMapping = z.infer<typeof FieldMappingSchema>

export const ImportedSourceSchema = z.object({
  id: z.string().uuid(),
  filename: z.string(),
  type: z.enum(['csv', 'text', 'garmin']),
  importedAt: z.iso.datetime(),
  rowCount: z.number().min(0),
  fieldMappings: z.array(FieldMappingSchema),
  dateRange: z.object({
    start: z.iso.date(),
    end: z.iso.date(),
  }).optional(),
})
export type ImportedSource = z.infer<typeof ImportedSourceSchema>
