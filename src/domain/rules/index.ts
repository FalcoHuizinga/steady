import type { SignalFn } from '../engine/types'
import { sleepScoreRule } from './sleep-score-rule'
import { sleepDebtRule } from './sleep-debt-rule'
import {
  morningEnergyRule,
  resistanceToIntensityRule,
  workPressureRule,
  lifePressureRule,
  lingeringFatigueRule,
  irritabilityRule,
} from './subjective-rules'
import { trainingFeltHeavyRule } from './training-felt-heavy-rule'
import { restingHRRule } from './resting-hr-rule'
import { severeFatigueOverride } from './severe-fatigue-override'

export const allRules: SignalFn[] = [
  sleepScoreRule,
  sleepDebtRule,
  morningEnergyRule,
  resistanceToIntensityRule,
  workPressureRule,
  lifePressureRule,
  lingeringFatigueRule,
  irritabilityRule,
  trainingFeltHeavyRule,
  restingHRRule,
  severeFatigueOverride,
]

export {
  sleepScoreRule,
  sleepDebtRule,
  morningEnergyRule,
  resistanceToIntensityRule,
  workPressureRule,
  lifePressureRule,
  lingeringFatigueRule,
  irritabilityRule,
  trainingFeltHeavyRule,
  restingHRRule,
  severeFatigueOverride,
}
