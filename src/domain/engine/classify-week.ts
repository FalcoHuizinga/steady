import type { WeekColor, WeekClassification, SignalResult } from '../models/week-classification'
import type { WeekData } from './types'
import { allRules } from '../rules'
import { computeDataCompleteness } from './data-completeness'
import { ORANGE_SIGNAL_COUNT, RED_SIGNAL_COUNT } from './thresholds'

export function classifyWeek(data: WeekData): WeekClassification {
  const signals = allRules.map((rule) => rule(data))
  const dataCompleteness = computeDataCompleteness(data)
  const triggered = signals.filter((s) => s.triggered)

  // Check severe fatigue override first
  const hasSevereFatigueOverride = triggered.some(
    (s) => s.ruleId === 'severe-fatigue-override'
  )

  const redSignals = triggered.filter((s) => s.severity === 'red')
  const orangeSignals = triggered.filter((s) => s.severity === 'orange')

  let color: WeekColor
  if (hasSevereFatigueOverride || redSignals.length >= RED_SIGNAL_COUNT) {
    color = 'red'
  } else if (
    redSignals.length >= 1 && orangeSignals.length >= ORANGE_SIGNAL_COUNT
  ) {
    // Mixed: some red + multiple orange = red
    color = 'red'
  } else if (
    orangeSignals.length >= ORANGE_SIGNAL_COUNT ||
    redSignals.length >= 1
  ) {
    color = 'orange'
  } else {
    color = 'green'
  }

  // Confidence: higher data completeness = higher confidence
  // With no data at all, we default to green but with very low confidence
  const confidence = Math.round(dataCompleteness * 100) / 100

  const reasoning = generateReasoning(color, triggered, dataCompleteness)

  return {
    weekStart: data.weekStart,
    color,
    confidence,
    signals,
    reasoning,
    dataCompleteness,
  }
}

function generateReasoning(
  color: WeekColor,
  triggered: SignalResult[],
  completeness: number
): string {
  if (completeness === 0) {
    return 'No data available yet. Complete a weekly check-in or import data to get your week assessment.'
  }

  const parts: string[] = []

  if (color === 'green') {
    parts.push('There is margin this week.')
    if (triggered.length === 0) {
      parts.push('No concerning signals detected.')
    } else {
      parts.push(
        `Minor note: ${triggered.map((s) => s.label).join('. ')}.`
      )
    }
  } else if (color === 'orange') {
    parts.push('Margin is getting thin.')
    const concerns = triggered
      .filter((s) => s.severity === 'orange' || s.severity === 'red')
      .map((s) => s.label)
    parts.push(concerns.join('. ') + '.')
  } else {
    parts.push('Recovery first this week.')
    const concerns = triggered
      .filter((s) => s.severity === 'red')
      .map((s) => s.label)
    if (concerns.length > 0) {
      parts.push(concerns.join('. ') + '.')
    }
    const orange = triggered
      .filter((s) => s.severity === 'orange')
      .map((s) => s.label)
    if (orange.length > 0) {
      parts.push('Also: ' + orange.join('. ') + '.')
    }
  }

  if (completeness < 0.5) {
    parts.push(
      'Note: limited data available — this assessment may change with more information.'
    )
  }

  return parts.join(' ')
}
