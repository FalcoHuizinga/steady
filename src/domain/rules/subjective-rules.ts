import type { SignalFn } from '../engine/types'
import { LIKERT_ORANGE, LIKERT_RED } from '../engine/thresholds'
import type { LikertField } from '../models/weekly-check-in'

function createSubjectiveRule(
  ruleId: string,
  field: LikertField,
  greenLabel: string,
  orangeLabel: string,
  redLabel: string
): SignalFn {
  return (data) => {
    if (!data.checkIn) {
      return {
        ruleId,
        triggered: false,
        label: 'No check-in data',
        category: 'subjective',
        severity: 'green',
      }
    }

    const value = data.checkIn[field]

    if (value >= LIKERT_RED) {
      return {
        ruleId,
        triggered: true,
        label: redLabel,
        category: 'subjective',
        severity: 'red',
      }
    }

    if (value >= LIKERT_ORANGE) {
      return {
        ruleId,
        triggered: true,
        label: orangeLabel,
        category: 'subjective',
        severity: 'orange',
      }
    }

    return {
      ruleId,
      triggered: false,
      label: greenLabel,
      category: 'subjective',
      severity: 'green',
    }
  }
}

export const morningEnergyRule = createSubjectiveRule(
  'morning-energy',
  'morningEnergy',
  'Morning energy feels good',
  'Mornings feel sluggish this week',
  'Mornings feel heavy and flat'
)

export const resistanceToIntensityRule = createSubjectiveRule(
  'resistance-to-intensity',
  'resistanceToIntensity',
  'Ready for intensity',
  'Some resistance to pushing hard',
  'Strong resistance to any intensity'
)

export const workPressureRule = createSubjectiveRule(
  'work-pressure',
  'workPressure',
  'Work pressure is manageable',
  'Work pressure is noticeably higher',
  'Work pressure is draining'
)

export const lifePressureRule = createSubjectiveRule(
  'life-pressure',
  'lifePressure',
  'Life/family pressure is manageable',
  'Life/family pressure is elevated',
  'Life/family pressure feels overwhelming'
)

export const lingeringFatigueRule = createSubjectiveRule(
  'lingering-fatigue',
  'lingeringFatigue',
  'Recovered from last week',
  'Still carrying some fatigue from previous week',
  'Lingering fatigue is significant'
)

export const irritabilityRule = createSubjectiveRule(
  'irritability',
  'irritability',
  'Feeling calm and balanced',
  'Irritability or restlessness creeping in',
  'Clearly on edge — irritability or unrest increasing'
)
