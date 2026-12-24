// The daily challenge on this phone (race update R6): the unfinished run, in the
// slot data store under "daily". The log of results is in dailyLogStore.ts.
// Neither is a career save: they never show in the Saves screen, a save code,
// a backup file, the cloud copy or the Passport stamp.
import { compressToUTF16, decompressFromUTF16 } from 'lz-string';
import type { GameState } from '../state';
import { deserialize, serialize } from './serialize';
import { withSlotStore } from './slotData';
import { SLOTS } from './storage';

const RUN = 'daily';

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
