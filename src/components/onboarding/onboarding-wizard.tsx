'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { preferencesRepository } from '@/infrastructure/db'
import type { UserPreferences } from '@/domain/models/user-preferences'

interface OnboardingWizardProps {
  onComplete: () => void
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [step, setStep] = useState(0)
  const [dataSource, setDataSource] = useState<UserPreferences['preferredDataSource']>('manual')

  async function handleFinish() {
    await preferencesRepository.save({
      onboardingCompleted: true,
      preferredDataSource: dataSource,
    })
    onComplete()
  }

  if (step === 0) {
    return (
      <div className="flex-1 flex flex-col justify-center px-6 py-12 max-w-md mx-auto">
        <div className="space-y-8 text-center">
          <div className="space-y-3">
            <h1 className="text-4xl font-normal text-stone-800 font-heading">Steady</h1>
            <p className="text-lg text-stone-500">
              Weekly guidance for recovery and load
            </p>
          </div>

          <div className="w-12 h-0.5 bg-stone-300 mx-auto" />

          <div className="space-y-4 text-left">
            <p className="text-stone-600 leading-relaxed">
              Steady helps you decide what your training week should look like —
              based on how you actually feel and what your data shows.
            </p>
            <p className="text-stone-600 leading-relaxed">
              Each week gets a simple color:
            </p>

            <div className="space-y-3 py-2">
              <div className="flex items-start gap-3">
                <span className="text-emerald-600 text-lg mt-0.5">●</span>
                <div>
                  <p className="font-medium text-stone-700">Green — there is margin</p>
                  <p className="text-sm text-stone-500">Train normally. 2–3 sessions, easy movement, walks.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-amber-500 text-lg mt-0.5">▲</span>
                <div>
                  <p className="font-medium text-stone-700">Orange — margin is thin</p>
                  <p className="text-sm text-stone-500">Reduce load. 1 session, easy movement, protect recovery.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-red-500 text-lg mt-0.5">■</span>
                <div>
                  <p className="font-medium text-stone-700">Red — recovery first</p>
                  <p className="text-sm text-stone-500">Walk. Rest. One gentle session at most, only if it helps.</p>
                </div>
              </div>
            </div>

            <p className="text-sm text-stone-500 leading-relaxed">
              This is not about reduced ambition. It is about realistic load
              capacity in a full life with work, family, and limited recovery
              margin.
            </p>
          </div>

          <Button onClick={() => setStep(1)} className="w-full" size="lg">
            Continue
          </Button>
        </div>
      </div>
    )
  }

  if (step === 1) {
    return (
      <div className="flex-1 flex flex-col justify-center px-6 py-12 max-w-md mx-auto">
        <div className="space-y-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold text-stone-800">How it works</h2>
            <p className="text-stone-500">
              Steady combines two things to assess your week:
            </p>
          </div>

          <div className="space-y-4">
            <Card>
              <CardContent className="pt-5 space-y-1">
                <p className="font-medium text-stone-700">Imported data</p>
                <p className="text-sm text-stone-500">
                  Sleep scores, activity logs, heart rate — from a CSV, text file,
                  or optionally Garmin Connect.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-5 space-y-1">
                <p className="font-medium text-stone-700">Weekly check-in</p>
                <p className="text-sm text-stone-500">
                  A short set of questions about how you feel this week. Not
                  everything shows up in device data.
                </p>
              </CardContent>
            </Card>
          </div>

          <p className="text-sm text-stone-500 leading-relaxed">
            Every recommendation explains why. No black boxes.
            All your data stays on this device.
          </p>

          <Button onClick={() => setStep(2)} className="w-full" size="lg">
            Continue
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col justify-center px-6 py-12 max-w-md mx-auto">
      <div className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-stone-800">Get started</h2>
          <p className="text-stone-500">
            How would you like to bring in your data?
          </p>
        </div>

        <div className="space-y-3">
          {[
            { value: 'file' as const, label: 'Upload a CSV or text file', desc: 'From Garmin Connect export, Apple Health, or other sources' },
            { value: 'manual' as const, label: 'Start manually', desc: 'Begin with the weekly check-in, add data later' },
          ].map((option) => (
            <button
              key={option.value}
              onClick={() => setDataSource(option.value)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                dataSource === option.value
                  ? 'border-stone-800 bg-stone-50'
                  : 'border-stone-200 bg-white hover:border-stone-300'
              }`}
            >
              <p className="font-medium text-stone-700">{option.label}</p>
              <p className="text-sm text-stone-500 mt-0.5">{option.desc}</p>
            </button>
          ))}
        </div>

        <Button onClick={handleFinish} className="w-full" size="lg">
          {dataSource === 'file' ? 'Continue to import' : 'Go to check-in'}
        </Button>
      </div>
    </div>
  )
}
