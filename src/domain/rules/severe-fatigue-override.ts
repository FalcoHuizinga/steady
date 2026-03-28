import type { SignalFn } from '../engine/types'

export const severeFatigueOverride: SignalFn = (data) => {
  if (!data.checkIn) {
    return {
      ruleId: 'severe-fatigue-override',
      triggered: false,
      label: 'No check-in data',
      category: 'subjective',
      severity: 'green',
    }
  }

  const { lingeringFatigue, morningEnergy, irritability } = data.checkIn

  // Hard override: extreme fatigue + extreme low energy
  if (lingeringFatigue >= 5 && morningEnergy >= 5) {
    return {
      ruleId: 'severe-fatigue-override',
      triggered: true,
      label:
        'Severe fatigue detected — extreme lingering fatigue combined with very low morning energy',
      category: 'subjective',
      severity: 'red',
    }
  }

  // Also override if all three are at max
  if (lingeringFatigue >= 5 && morningEnergy >= 4 && irritability >= 4) {
    return {
      ruleId: 'severe-fatigue-override',
      triggered: true,
      label:
        'Multiple severe stress indicators — fatigue, low energy, and irritability all elevated',
      category: 'subjective',
      severity: 'red',
    }
  }

  return {
    ruleId: 'severe-fatigue-override',
    triggered: false,
    label: 'No severe fatigue pattern',
    category: 'subjective',
    severity: 'green',
  }
}
