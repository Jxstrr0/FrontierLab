// The daily challenge's log of results, under `frontierlab.daily` on this phone
// only. Apart from dailyStore.ts so the start screen can show the streak without
// downloading the simulation.
import { localStore } from './slotData';

const LOG_KEY = 'frontierlab.daily';

/** The stored log as it is; tidyLog (src/sim/daily.ts) makes it safe to use. */
export function loadDailyRaw(): unknown {
  try {
    return JSON.parse(localStore()?.getItem(LOG_KEY) ?? 'null') as unknown;
  } catch {
    return null;
  }
}

export function saveDailyRaw(log: unknown): void {
  try {
    localStore()?.setItem(LOG_KEY, JSON.stringify(log));
  } catch {
    // Storage full or blocked: the day still plays, it just isn't remembered.
  }
}
