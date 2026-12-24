// Saving the running game to a slot. Apart from storage.ts because it needs the
// simulation (the save's shape and the Passport stamp's numbers).
import { compressToUTF16 } from 'lz-string';
import type { GameState } from '../state';
import { keepPassportStamp } from './passport';
import { serialize } from './serialize';
import { slotMetaFor, writeSlot, type SlotId } from './storage';

/**
 * Writes a game to a slot. The game is captured at once, so it can keep
 * running while the write finishes. Resolves to an error message, or null.
 */
export function saveToSlot(slot: SlotId, state: GameState): Promise<string | null> {
  // A daily challenge run is not a career: it saves itself elsewhere (dailyStore.ts).
  if (state.scenario?.daily) return Promise.resolve('A daily run saves itself.');
  // The Longlight Passport stamp follows every save (passport.ts); it is never part of one.
  keepPassportStamp(state);
  return writeSlot(slot, compressToUTF16(serialize(state)), slotMetaFor(slot, state));
}
