'use client'

import { useEffect, useState, useCallback } from 'react'
import { usePreferences } from '@/hooks/use-database'
import { useNavigationStore } from '@/stores/navigation-store'
import { OnboardingWizard } from '@/components/onboarding/onboarding-wizard'
import { DashboardView } from '@/components/dashboard/dashboard-view'
import { CheckInForm } from '@/components/check-in/check-in-form'
import { ImportFlow } from '@/components/import/import-flow'
import { ColorTimeline } from '@/components/history/color-timeline'
import { SettingsView } from '@/components/settings/settings-view'
import { BottomNav } from '@/components/shared/bottom-nav'

export default function Home() {
  const [mounted, setMounted] = useState(false)
  const [onboardingDone, setOnboardingDone] = useState<boolean | null>(null)
  const preferences = usePreferences()
  const { activeTab, setActiveTab } = useNavigationStore()

  useEffect(() => {
    setMounted(true)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (preferences !== undefined) {
      setOnboardingDone(preferences.onboardingCompleted)
      if (preferences.onboardingCompleted && preferences.preferredDataSource === 'file') {
        // If user chose file import during onboarding, go to import tab
      }
    }
  }, [preferences])

  const handleOnboardingComplete = useCallback(() => {
    setOnboardingDone(true)
    if (preferences?.preferredDataSource === 'file') {
      setActiveTab('import')
    } else {
      setActiveTab('check-in')
    }
  }, [preferences, setActiveTab])

  const handleCheckInComplete = useCallback(() => {
    setActiveTab('dashboard')
  }, [setActiveTab])

  if (!mounted || onboardingDone === null) {
    return (
      <main className="flex-1 flex items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-semibold text-stone-800">Steady</h1>
          <p className="text-stone-500 text-lg">
            Weekly guidance for recovery and load
          </p>
        </div>
      </main>
    )
  }

  if (!onboardingDone) {
    return (
      <main className="flex-1 flex flex-col">
        <OnboardingWizard onComplete={handleOnboardingComplete} />
      </main>
    )
  }

  return (
    <>
      <main className="flex-1 px-4 pt-6 pb-20 max-w-5xl mx-auto w-full lg:px-8 lg:pt-8">
        <div key={activeTab} className="tab-content">
          {activeTab === 'dashboard' && <DashboardView />}
          {activeTab === 'check-in' && (
            <CheckInForm onComplete={handleCheckInComplete} />
          )}
          {activeTab === 'import' && <ImportFlow />}
          {activeTab === 'history' && <ColorTimeline />}
          {activeTab === 'settings' && <SettingsView />}
        </div>
      </main>
      <BottomNav />
    </>
  )
}
