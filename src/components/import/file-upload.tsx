'use client'

import { useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useImportWizardStore } from '@/stores/import-wizard-store'
import { Upload } from 'lucide-react'
import { parseCSV } from '@/domain/parsers/csv-parser'
import { parseTextFile } from '@/domain/parsers/text-parser'

export function FileUpload() {
  const inputRef = useRef<HTMLInputElement>(null)
  const { setFile, setParsedResult, setStep, setError, error } = useImportWizardStore()

  const handleFile = useCallback(
    async (file: File) => {
      setFile(file)
      setError(null)

      try {
        const text = await file.text()
        const isCSV = file.name.endsWith('.csv')

        if (isCSV) {
          const result = parseCSV(text)
          if (result.headers.length === 0) {
            setError('Could not detect any columns in this file.')
            return
          }
          setParsedResult(result)
          setStep('mapping')
        } else {
          const textResult = parseTextFile(text)
          if (textResult.csvResult) {
            setParsedResult(textResult.csvResult)
            setStep('mapping')
          } else {
            setError(
              'This file does not appear to contain structured data (CSV or TSV). Try a different file format.'
            )
          }
        }
      } catch {
        setError('Could not read this file. Please try again.')
      }
    },
    [setFile, setParsedResult, setStep, setError]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-stone-800 font-heading">Import data</h2>
        <p className="text-sm text-stone-500">
          Upload a CSV or text file with sleep or activity data.
        </p>
      </div>

      <Card
        className="border-2 border-dashed border-stone-300 cursor-pointer hover:border-stone-400 hover:bg-stone-50 transition-colors bg-stone-50/50"
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
      >
        <CardContent className="py-12 text-center space-y-3">
          <Upload className="w-8 h-8 text-stone-400 mx-auto" />
          <p className="text-stone-600 font-medium">
            Drop a file here or tap to browse
          </p>
          <p className="text-xs text-stone-400">
            Supports CSV, TSV, and text files
          </p>
        </CardContent>
      </Card>

      <input
        ref={inputRef}
        type="file"
        accept=".csv,.tsv,.txt,.text"
        onChange={handleSelect}
        className="hidden"
      />

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs text-stone-400 font-medium">Supported sources</p>
        <div className="text-xs text-stone-400 space-y-1">
          <p>• Garmin Connect CSV export (sleep, activities)</p>
          <p>• Apple Health CSV export</p>
          <p>• Any CSV/TSV with date + sleep or activity columns</p>
        </div>
      </div>
    </div>
  )
}
