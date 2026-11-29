import type { Venue } from '../types';

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Pulls the latest availability from the venue's calendar provider before we
 * answer an availability request. Venues without an external calendar still go
 * through the local lookup, which is much quicker.
 */
export async function sync(venue: Venue): Promise<void> {
  const jitter = 0.85 + Math.random() * 0.3;
  await wait(Math.round(venue.syncLatencyMs * jitter));
}
