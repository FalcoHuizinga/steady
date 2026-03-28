import type { SignalFn } from '../engine/types'
import {
  SLEEP_SCORE_GREEN,
  SLEEP_SCORE_ORANGE_LOW,
} from '../engine/thresholds'

export const sleepScoreRule: SignalFn = (data) => {
  const scores = data.sleep
    .map((s) => s.score)
    .filter((s): s is number => s != null)

  if (scores.length === 0) {
    return {
      ruleId: 'sleep-score',
      triggered: false,
      label: 'No sleep score data available',
      category: 'sleep',
      severity: 'green',
    }
  }

  const avg = scores.reduce((a, b) => a + b, 0) / scores.length
  const daysBelow65 = scores.filter((s) => s < SLEEP_SCORE_GREEN).length

  if (avg < SLEEP_SCORE_ORANGE_LOW) {
    return {
      ruleId: 'sleep-score',
      triggered: true,
      label: `Average sleep score ${Math.round(avg)} is below ${SLEEP_SCORE_ORANGE_LOW}`,
      category: 'sleep',
      severity: 'red',
    }
  }

  if (avg < SLEEP_SCORE_GREEN || daysBelow65 >= 3) {
    return {
      ruleId: 'sleep-score',
      triggered: true,
      label: `Sleep score averaging ${Math.round(avg)}, multiple days below ${SLEEP_SCORE_GREEN}`,
      category: 'sleep',
      severity: 'orange',
    }
  }

  return {
    ruleId: 'sleep-score',
    triggered: false,
    label: `Sleep score averaging ${Math.round(avg)} — looking good`,
    category: 'sleep',
    severity: 'green',
  }
}
