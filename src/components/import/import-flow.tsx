'use client'

import { useImportWizardStore } from '@/stores/import-wizard-store'
import { FileUpload } from './file-upload'
import { FieldMappingStep } from './field-mapping-step'
import { ImportPreview } from './import-preview'
import { ImportDone } from './import-done'

export function ImportFlow() {
  const { step } = useImportWizardStore()

  switch (step) {
    case 'upload':
      return <FileUpload />
    case 'mapping':
      return <FieldMappingStep />
    case 'preview':
      return <ImportPreview />
    case 'done':
      return <ImportDone />
  }
}
