import type { SignalFn } from '../engine/types'
import { SLEEP_DEBT_ORANGE, SLEEP_DEBT_RED } from '../engine/thresholds'

export const sleepDebtRule: SignalFn = (data) => {
  // Calculate sleep debt from duration vs need, or use explicit debt field
  const debts = data.sleep
    .map((s) => {
      if (s.debtMinutes != null) return s.debtMinutes
      if (s.durationMinutes != null && s.needMinutes != null) {
        return Math.max(0, s.needMinutes - s.durationMinutes)
      }
      return null
    })
    .filter((d): d is number => d != null)

  if (debts.length === 0) {
    return {
      ruleId: 'sleep-debt',
      triggered: false,
      label: 'No sleep debt data available',
      category: 'sleep',
      severity: 'green',
    }
  }

  const totalDebt = debts.reduce((a, b) => a + b, 0)
  const nightsBelowNeed = data.sleep.filter((s) => {
    if (s.durationMinutes != null && s.needMinutes != null) {
      return s.durationMinutes < s.needMinutes
    }
    return false
  }).length

  if (totalDebt >= SLEEP_DEBT_RED) {
    return {
      ruleId: 'sleep-debt',
      triggered: true,
      label: `Accumulated ${Math.round(totalDebt / 60)}h sleep debt — clearly below sleep need`,
      category: 'sleep',
      severity: 'red',
    }
  }

  if (totalDebt >= SLEEP_DEBT_ORANGE || nightsBelowNeed >= 4) {
    return {
      ruleId: 'sleep-debt',
      triggered: true,
      label: `${Math.round(totalDebt / 60)}h sleep debt, ${nightsBelowNeed} nights below need`,
      category: 'sleep',
      severity: 'orange',
    }
  }

  return {
    ruleId: 'sleep-debt',
    triggered: false,
    label: 'Sleep duration close to need',
    category: 'sleep',
    severity: 'green',
  }
}
