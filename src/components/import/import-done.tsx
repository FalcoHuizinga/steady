'use client'

import { Button } from '@/components/ui/button'
import { useImportWizardStore } from '@/stores/import-wizard-store'
import { useNavigationStore } from '@/stores/navigation-store'

export function ImportDone() {
  const { transformResult, reset } = useImportWizardStore()
  const { setActiveTab } = useNavigationStore()

  const total =
    (transformResult?.sleep.length ?? 0) + (transformResult?.activities.length ?? 0)

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-12">
      <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
        <span className="text-2xl text-emerald-600">✓</span>
      </div>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-stone-800">
          Import complete
        </h2>
        <p className="text-sm text-stone-500">
          {total} records imported successfully.
        </p>
      </div>
      <div className="flex gap-3">
        <Button
          variant="outline"
          onClick={() => {
            reset()
          }}
        >
          Import more
        </Button>
        <Button
          onClick={() => {
            reset()
            setActiveTab('dashboard')
          }}
        >
          View dashboard
        </Button>
      </div>
    </div>
  )
}
