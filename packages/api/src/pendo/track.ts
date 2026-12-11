import axios from 'axios';
import { logger } from '@librechat/data-schemas';
import { createAxiosInstance } from '../utils/axios';

export type PendoTrackPropertyValue = string | number | boolean;

export interface PendoTrackEvent {
  /** Registered Pendo track type name; sent verbatim. */
  event: string;
  visitorId?: string | null;
  accountId?: string | null;
  properties?: Record<string, PendoTrackPropertyValue | undefined>;
}

const DEFAULT_PENDO_DATA_HOST = 'data.pendo.io';
const SYSTEM_ID = 'system';
const TRACK_TIMEOUT_MS = 5000;

function compactProperties(
  properties: PendoTrackEvent['properties'],
): Record<string, PendoTrackPropertyValue> {
  const compact: Record<string, PendoTrackPropertyValue> = {};
  for (const [key, value] of Object.entries(properties ?? {})) {
    if (value !== undefined) {
      compact[key] = value;
    }
  }
  return compact;
}

/**
 * Sends one server-side Pendo Track Event. Delivery is fire-and-forget: the call never throws
 * and never delays the caller, and a failed request is only logged. Tracking stays off until
 * `PENDO_TRACK_EVENT_SECRET` holds the Pendo track event integration key; `PENDO_DATA_HOST`
 * overrides the default data host.
 */
export function trackPendoEvent(
  input: PendoTrackEvent,
  env: NodeJS.ProcessEnv = process.env,
): void {
  const integrationKey = env.PENDO_TRACK_EVENT_SECRET;
  if (!integrationKey) {
    return;
  }

  const dataHost = env.PENDO_DATA_HOST || DEFAULT_PENDO_DATA_HOST;
  const body = {
    type: 'track',
    event: input.event,
    visitorId: input.visitorId || SYSTEM_ID,
    accountId: input.accountId || SYSTEM_ID,
    timestamp: Date.now(),
    properties: compactProperties(input.properties),
  };

  try {
    createAxiosInstance()
      .post(`https://${dataHost}/data/track`, body, {
        timeout: TRACK_TIMEOUT_MS,
        headers: {
          'Content-Type': 'application/json',
          'x-pendo-integration-key': integrationKey,
        },
      })
      .catch((error: unknown) => {
        const status = axios.isAxiosError(error) ? error.response?.status : undefined;
        logger.warn(
          `[pendo] Track event "${input.event}" was not delivered${status ? ` (HTTP ${status})` : ''}`,
        );
      });
  } catch {
    logger.warn(`[pendo] Track event "${input.event}" could not be sent`);
  }
}
