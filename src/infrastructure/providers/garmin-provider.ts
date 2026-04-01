import type { DataProvider, DataProviderResult } from './data-provider'
import { featureFlags } from '@/lib/feature-flags'

/**
 * GarminProvider — scaffold for official Garmin Connect API integration.
 *
 * This provider requires:
 * 1. Approved Garmin Connect developer access (https://developer.garmin.com/)
 * 2. OAuth 1.0a consumer key and secret
 * 3. Environment variables:
 *    - GARMIN_CONSUMER_KEY
 *    - GARMIN_CONSUMER_SECRET
 *    - NEXT_PUBLIC_GARMIN_ENABLED=true
 *
 * The Garmin Health API provides:
 * - Daily sleep summaries (score, duration, levels)
 * - Activity summaries (type, duration, distance, HR zones)
 * - Body composition (resting HR, weight)
 *
 * Implementation steps (when credentials are available):
 * 1. Implement OAuth 1.0a flow in a Next.js API route
 * 2. Store access tokens securely (encrypted in IndexedDB or server-side)
 * 3. Fetch daily summaries and map to domain models
 * 4. Handle token refresh and API rate limits
 *
 * This file is intentionally minimal. It will not attempt any API calls,
 * scraping, or unofficial workarounds.
 */
export class GarminProvider implements DataProvider {
  id = 'garmin'
  name = 'Garmin Connect'
  description = 'Sync data from Garmin Connect (requires developer access)'

  isAvailable(): boolean {
    return featureFlags.garminConnect
  }

  async fetchData(
    _dateRange?: { start: string; end: string }
  ): Promise<DataProviderResult> {
    if (!this.isAvailable()) {
      return {
        sleep: [],
        activities: [],
        warnings: [
          'Garmin Connect integration is not enabled. ' +
          'Set NEXT_PUBLIC_GARMIN_ENABLED=true and configure OAuth credentials. ' +
          'See .env.example for details.',
        ],
      }
    }

    // TODO: Implement when Garmin developer credentials are available
    // 1. Check for valid access token
    // 2. Fetch /wellness-api/rest/dailySleep
    // 3. Fetch /wellness-api/rest/activities
    // 4. Map responses to DailySleepMetrics[] and DailyActivityMetrics[]

    return {
      sleep: [],
      activities: [],
      warnings: [
        'Garmin Connect integration is enabled but not yet implemented. ' +
        'Use CSV export from Garmin Connect in the meantime.',
      ],
    }
  }
}
