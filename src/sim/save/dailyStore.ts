// The daily challenge on this phone (race update R6): the log of results under
// `frontierlab.daily`, and the unfinished run in the slot data store under
// "daily". Neither is a career save: they never show in the Saves screen, a save
// code, a backup file, the cloud copy or the Passport stamp.
import { compressToUTF16, decompressFromUTF16 } from 'lz-string';
import type { GameState } from '../state';
import { deserialize, serialize } from './serialize';
import { localStore, withSlotStore } from './slotData';
import { SLOTS } from './storage';

const LOG_KEY = 'frontierlab.daily';
const RUN = 'daily';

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

/** Resolves to false when the run couldn't be kept. */
export function saveDailyRun(state: GameState): Promise<boolean> {
  const data = compressToUTF16(serialize(state));
  return withSlotStore(SLOTS, async (store) => {
    if (!store) return false;
    try {
      await store.put(RUN, data);
      return true;
    } catch {
      return false;
    }
  });
}

export function loadDailyRun(): Promise<GameState | null> {
  return withSlotStore(SLOTS, async (store) => {
    try {
      const raw = await store?.get(RUN);
      const json = raw ? decompressFromUTF16(raw) : null;
      const state = json ? deserialize(json) : null;
      return state?.scenario?.daily ? state : null;
    } catch {
      return null;
    }
  });
}

export function clearDailyRun(): Promise<void> {
  return withSlotStore(SLOTS, async (store) => {
    await store?.remove(RUN).catch(() => undefined);
  });
}
