import type { SignalFn } from '../engine/types'
import {
  RESTING_HR_ORANGE_DELTA,
  RESTING_HR_RED_DELTA,
} from '../engine/thresholds'

export const restingHRRule: SignalFn = (data) => {
  const baseline = data.restingHRBaseline
  if (baseline == null) {
    return {
      ruleId: 'resting-hr',
      triggered: false,
      label: 'No resting HR baseline set',
      category: 'physiological',
      severity: 'green',
    }
  }

  const hrValues = data.sleep
    .map((s) => s.restingHR)
    .filter((hr): hr is number => hr != null)

  if (hrValues.length === 0) {
    return {
      ruleId: 'resting-hr',
      triggered: false,
      label: 'No resting HR data this week',
      category: 'physiological',
      severity: 'green',
    }
  }

  const avgHR = hrValues.reduce((a, b) => a + b, 0) / hrValues.length
  const delta = avgHR - baseline

  if (delta >= RESTING_HR_RED_DELTA) {
    return {
      ruleId: 'resting-hr',
      triggered: true,
      label: `Resting HR elevated +${Math.round(delta)} bpm above baseline`,
      category: 'physiological',
      severity: 'red',
    }
  }

  if (delta >= RESTING_HR_ORANGE_DELTA) {
    return {
      ruleId: 'resting-hr',
      triggered: true,
      label: `Resting HR slightly elevated +${Math.round(delta)} bpm`,
      category: 'physiological',
      severity: 'orange',
    }
  }

  return {
    ruleId: 'resting-hr',
    triggered: false,
    label: `Resting HR normal (${Math.round(avgHR)} bpm)`,
    category: 'physiological',
    severity: 'green',
  }
}
