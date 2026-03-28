import type { WeekColor } from '../models/week-classification'
import type {
  WeekRecommendation,
  SessionSuggestion,
} from '../models/week-recommendation'

export function generateRecommendation(
  weekStart: string,
  color: WeekColor
): WeekRecommendation {
  switch (color) {
    case 'green':
      return greenRecommendation(weekStart)
    case 'orange':
      return orangeRecommendation(weekStart)
    case 'red':
      return redRecommendation(weekStart)
  }
}

function greenRecommendation(weekStart: string): WeekRecommendation {
  const sessions: SessionSuggestion[] = [
    {
      type: 'training',
      label: 'Training session 1',
      durationRange: '45–75 min',
      notes: 'Main session — run, HIIT, or sport-specific',
      isCore: true,
    },
    {
      type: 'training',
      label: 'Training session 2',
      durationRange: '45–75 min',
      notes: 'Second main session — vary from session 1',
      isCore: true,
    },
    {
      type: 'easy_run',
      label: 'Easy run, trail, or bike',
      durationRange: '30–60 min',
      notes: 'Truly easy pace — conversation speed',
      isCore: true,
    },
    {
      type: 'walk',
      label: 'Daily walks',
      durationRange: '20–45 min',
      notes: 'Every day — walking has real value',
      isCore: true,
    },
    {
      type: 'cardio_other',
      label: 'Optional: easy trail, long walk, or hike',
      durationRange: '30–90 min',
      notes: 'Bonus session — only if it feels like release, not extra load',
      isCore: false,
    },
  ]

  return {
    weekStart,
    color: 'green',
    sessions,
    warnings: [
      'Maximum 3 real training stimuli this week',
      'Do not stack hard days back-to-back',
      'At least 1 truly light day between intensive sessions',
    ],
    substitutions: [
      'One training session can be replaced with strength/mobility if preferred',
      'Easy run can be swapped for trail, bike, or mountain bike',
    ],
    removeFirst: [],
    principles: [
      'There is margin — use it wisely, not recklessly',
      'One session this week is a replaceable bonus, not a core requirement',
      'Easy runs must stay easy',
    ],
  }
}

function orangeRecommendation(weekStart: string): WeekRecommendation {
  const sessions: SessionSuggestion[] = [
    {
      type: 'training',
      label: 'Training session (reduced intensity or volume)',
      durationRange: '40–60 min',
      notes: 'One solid session — not maximum effort',
      isCore: true,
    },
    {
      type: 'easy_run',
      label: 'Easy run or trail',
      durationRange: '25–45 min',
      notes: 'Keep it genuinely easy',
      isCore: true,
    },
    {
      type: 'walk',
      label: 'Daily walks',
      durationRange: '20–45 min',
      notes: 'Walks remain — they are not optional',
      isCore: true,
    },
    {
      type: 'mobility',
      label: 'Optional: strength or mobility',
      durationRange: '20–30 min',
      notes: 'Light maintenance only — replaces, does not add to load',
      isCore: false,
    },
  ]

  return {
    weekStart,
    color: 'orange',
    sessions,
    warnings: [
      'Do not add a third training stimulus',
      'Watch for tempo sessions that quietly become too hard',
      'If in doubt, skip the bonus and walk instead',
    ],
    substitutions: [
      'Training session can be shortened or made lighter',
      'Replace second training with 20–30 min strength/mobility',
      'Trail or hike as release, not hidden training',
    ],
    removeFirst: [
      'Third training stimulus',
      'Any "extra" session beyond the plan',
      'Tempo or intensity within easy sessions',
    ],
    principles: [
      'Margin is getting thin — protect it',
      'This is not about reduced ambition, it is about realistic load capacity',
      'Better to arrive at next week with reserves than to dig deeper now',
    ],
  }
}

function redRecommendation(weekStart: string): WeekRecommendation {
  const sessions: SessionSuggestion[] = [
    {
      type: 'walk',
      label: 'Daily walks',
      durationRange: '20–45 min',
      notes: 'Walking is the base this week — it counts',
      isCore: true,
    },
    {
      type: 'restorative',
      label: 'Optional: easy restorative movement',
      durationRange: '20–30 min',
      notes: 'Only if it genuinely refreshes — not out of guilt',
      isCore: false,
    },
    {
      type: 'mobility',
      label: 'Optional: light mobility or stretching',
      durationRange: '15–20 min',
      notes: 'Only if it feels restorative, not obligatory',
      isCore: false,
    },
  ]

  return {
    weekStart,
    color: 'red',
    sessions,
    warnings: [
      'No mandatory training this week',
      'Do not compensate or try to catch up',
      'Avoid "I should at least do one hard session" thinking',
      'Rest is not wasted time — it is the work this week',
    ],
    substitutions: [],
    removeFirst: [
      'All structured training sessions',
      'Any intensity within movement',
      'Expectations about maintaining fitness this week',
    ],
    principles: [
      'Recovery first — this is the priority',
      'Walking and rest are sufficient',
      'One genuinely easy movement session is the maximum, not the target',
      'Next week will be better if you protect this one',
    ],
  }
}
