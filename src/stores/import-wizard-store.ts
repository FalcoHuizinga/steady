'use client'

import { create } from 'zustand'
import type { ParsedCSVResult } from '@/domain/parsers/csv-parser'
import type { DetectedMapping } from '@/domain/parsers/field-mapping'
import type { TransformResult } from '@/domain/parsers/row-transformer'

export type ImportStep = 'upload' | 'mapping' | 'preview' | 'done'

interface ImportWizardState {
  step: ImportStep
  file: File | null
  parsedResult: ParsedCSVResult | null
  mappings: DetectedMapping[]
  transformResult: TransformResult | null
  isImporting: boolean
  error: string | null

  setStep: (step: ImportStep) => void
  setFile: (file: File) => void
  setParsedResult: (result: ParsedCSVResult) => void
  setMappings: (mappings: DetectedMapping[]) => void
  setTransformResult: (result: TransformResult) => void
  setIsImporting: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

export const useImportWizardStore = create<ImportWizardState>((set) => ({
  step: 'upload',
  file: null,
  parsedResult: null,
  mappings: [],
  transformResult: null,
  isImporting: false,
  error: null,

  setStep: (step) => set({ step }),
  setFile: (file) => set({ file, error: null }),
  setParsedResult: (result) => set({ parsedResult: result, mappings: result.detectedMappings }),
  setMappings: (mappings) => set({ mappings }),
  setTransformResult: (result) => set({ transformResult: result }),
  setIsImporting: (isImporting) => set({ isImporting }),
  setError: (error) => set({ error }),
  reset: () =>
    set({
      step: 'upload',
      file: null,
      parsedResult: null,
      mappings: [],
      transformResult: null,
      isImporting: false,
      error: null,
    }),
}))
