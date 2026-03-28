export interface KnownField {
  key: string
  label: string
  aliases: string[]
  type: 'date' | 'number' | 'string' | 'activity_type'
  target: 'sleep' | 'activity' | 'shared'
  transform?: (raw: string) => unknown
}

function parseNumber(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, '').trim()
  const n = Number(cleaned)
  return isNaN(n) ? undefined : n
}

function parseMinutesFromHHMM(raw: string): number | undefined {
  const match = raw.match(/^(\d+):(\d{2})$/)
  if (match) return Number(match[1]) * 60 + Number(match[2])
  const n = parseNumber(raw)
  // If value > 24 assume minutes, else assume hours
  if (n == null) return undefined
  return n > 24 ? n : Math.round(n * 60)
}

const ACTIVITY_TYPE_MAP: Record<string, string> = {
  running: 'run',
  run: 'run',
  trail_running: 'trail',
  trail: 'trail',
  cycling: 'cycle',
  road_cycling: 'cycle',
  biking: 'cycle',
  mountain_biking: 'mountain_bike',
  mountain_bike: 'mountain_bike',
  mtb: 'mountain_bike',
  swimming: 'swim',
  pool_swimming: 'swim',
  open_water_swimming: 'swim',
  swim: 'swim',
  strength_training: 'strength',
  strength: 'strength',
  weight_training: 'strength',
  hiit: 'hiit',
  yoga: 'mobility',
  pilates: 'mobility',
  mobility: 'mobility',
  stretching: 'mobility',
  walking: 'walk',
  walk: 'walk',
  hiking: 'hike',
  hike: 'hike',
  cardio: 'cardio_other',
  elliptical: 'cardio_other',
  rowing: 'cardio_other',
  indoor_rowing: 'cardio_other',
}

function parseActivityType(raw: string): string {
  const key = raw.toLowerCase().replace(/[\s-]+/g, '_').trim()
  return ACTIVITY_TYPE_MAP[key] ?? 'other'
}

export const KNOWN_FIELDS: KnownField[] = [
  // Date
  {
    key: 'date',
    label: 'Date',
    aliases: ['date', 'day', 'calendar_date', 'start_date', 'activity_date', 'sleep_date'],
    type: 'date',
    target: 'shared',
  },
  // Sleep fields
  {
    key: 'sleepScore',
    label: 'Sleep Score',
    aliases: ['sleep_score', 'sleep score', 'score', 'sleep_quality', 'sleep quality', 'overall_score'],
    type: 'number',
    target: 'sleep',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'sleepDuration',
    label: 'Sleep Duration',
    aliases: ['sleep_duration', 'sleep duration', 'total_sleep', 'duration', 'time_asleep', 'sleep_time', 'hours_slept'],
    type: 'number',
    target: 'sleep',
    transform: (r) => parseMinutesFromHHMM(r),
  },
  {
    key: 'sleepNeed',
    label: 'Sleep Need',
    aliases: ['sleep_need', 'sleep need', 'needed_sleep', 'target_sleep', 'sleep_goal'],
    type: 'number',
    target: 'sleep',
    transform: (r) => parseMinutesFromHHMM(r),
  },
  {
    key: 'sleepDebt',
    label: 'Sleep Debt',
    aliases: ['sleep_debt', 'sleep debt', 'sleep_deficit', 'deficit'],
    type: 'number',
    target: 'sleep',
    transform: (r) => parseMinutesFromHHMM(r),
  },
  {
    key: 'restingHR',
    label: 'Resting Heart Rate',
    aliases: ['resting_hr', 'resting_heart_rate', 'resting heart rate', 'rhr', 'rest_hr', 'lowest_hr'],
    type: 'number',
    target: 'sleep',
    transform: (r) => parseNumber(r),
  },
  // Activity fields
  {
    key: 'activityType',
    label: 'Activity Type',
    aliases: ['activity_type', 'activity type', 'type', 'sport', 'workout_type', 'exercise_type', 'activity_name'],
    type: 'activity_type',
    target: 'activity',
    transform: (r) => parseActivityType(r),
  },
  {
    key: 'activityDuration',
    label: 'Activity Duration',
    aliases: ['activity_duration', 'workout_duration', 'elapsed_time', 'moving_time', 'time', 'duration_minutes'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseMinutesFromHHMM(r),
  },
  {
    key: 'distance',
    label: 'Distance (km)',
    aliases: ['distance', 'distance_km', 'total_distance', 'distance_mi'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'steps',
    label: 'Steps',
    aliases: ['steps', 'step_count', 'total_steps', 'daily_steps'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'intensityMinutes',
    label: 'Intensity Minutes',
    aliases: ['intensity_minutes', 'intensity minutes', 'active_minutes', 'moderate_intensity', 'vigorous_minutes'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'calories',
    label: 'Calories',
    aliases: ['calories', 'kcal', 'total_calories', 'active_calories', 'calories_burned'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'avgHR',
    label: 'Average Heart Rate',
    aliases: ['avg_hr', 'average_hr', 'average_heart_rate', 'avg_heart_rate', 'mean_hr'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
  {
    key: 'trainingLoad',
    label: 'Training Load',
    aliases: ['training_load', 'training load', 'load', 'training_effect', 'epoc'],
    type: 'number',
    target: 'activity',
    transform: (r) => parseNumber(r),
  },
]

export const KNOWN_FIELD_MAP = new Map(KNOWN_FIELDS.map((f) => [f.key, f]))
