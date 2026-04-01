import type { DataProvider, DataProviderResult } from './data-provider'
import { parseCSV } from '@/domain/parsers/csv-parser'
import { parseTextFile } from '@/domain/parsers/text-parser'
import { toFieldMappings } from '@/domain/parsers/field-mapping'
import { transformRows } from '@/domain/parsers/row-transformer'

export class FileUploadProvider implements DataProvider {
  id = 'file-upload'
  name = 'File Upload'
  description = 'Import data from CSV or text files'

  isAvailable(): boolean {
    return true
  }

  async fetchData(): Promise<DataProviderResult> {
    throw new Error(
      'FileUploadProvider.fetchData() should not be called directly. ' +
      'Use the import wizard UI flow instead.'
    )
  }

  async processFile(file: File): Promise<DataProviderResult> {
    const text = await file.text()
    const isCSV = file.name.endsWith('.csv')

    let parsed
    if (isCSV) {
      parsed = parseCSV(text)
    } else {
      const textResult = parseTextFile(text)
      if (!textResult.csvResult) {
        return { sleep: [], activities: [], warnings: ['Unrecognized file format'] }
      }
      parsed = textResult.csvResult
    }

    const fieldMappings = toFieldMappings(parsed.detectedMappings)
    const result = transformRows(parsed.rows, fieldMappings)

    return {
      sleep: result.sleep,
      activities: result.activities,
      dateRange: result.dateRange,
      warnings: result.warnings,
    }
  }
}
