import type { SignalFn } from '../engine/types'

export const trainingFeltHeavyRule: SignalFn = (data) => {
  if (!data.checkIn) {
    return {
      ruleId: 'training-felt-heavy',
      triggered: false,
      label: 'No check-in data',
      category: 'training',
      severity: 'green',
    }
  }

  if (data.checkIn.trainingFeltHeavy) {
    return {
      ruleId: 'training-felt-heavy',
      triggered: true,
      label: 'Normal training felt unusually heavy this week',
      category: 'training',
      severity: 'orange',
    }
  }

  return {
    ruleId: 'training-felt-heavy',
    triggered: false,
    label: 'Training felt normal',
    category: 'training',
    severity: 'green',
  }
}
