export const featureFlags = {
  garminConnect: process.env.NEXT_PUBLIC_GARMIN_ENABLED === 'true',
} as const
