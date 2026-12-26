// Save slots (SCREENS §26): one autosave plus three manual slots. Each slot
// keeps the serialized game (lz-string compressed) in IndexedDB (slotData.ts)
// and a small metadata record for the slot cards in localStorage, so menus can
// list the slots without waiting. Storage can be missing or full (private
// windows, quotas), so every access is guarded and reports failure. Each card
// also carries a checksum of the stored save so a damaged slot is caught on load
// instead of half-loading. Key names never change, so old saves keep loading.
// This is the only module allowed to touch browser storage (CLAUDE.md); the
// simulation itself never calls it. The start screen loads this file, so it
// imports nothing that brings the simulation with it: saving is in saveSlot.ts.
import { decompressFromUTF16 } from 'lz-string';
import type { LogoShape } from '../../data/types';
import { dateOf } from '../calendar';
import { coverMetaFor, type CoverMeta } from '../coverMeta';
import type { GameState, Settings } from '../state';
import { checksum } from './checksum';
import { localStore, withSlotStore } from './slotData';

export { keepSaves, savesKept } from './slotData';
export { loadCloudText, saveCloudText } from './cloudStore';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const gameDate = (startDate: string, day: number) => {
  const d = dateOf(startDate, day);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

export type SlotId = 'auto' | '1' | '2' | '3';
export const SLOTS: SlotId[] = ['auto', '1', '2', '3'];

export interface SaveMeta {
  slot: SlotId;
  bankName: string;
  monogram: string;
  brandInk: string;
  /** The mark's outline; missing on slots written before v20 (drawn round). */
  logoShape?: LogoShape;
  date: string;
  day: number;
  cash: number;
  savedAt: number;
  /** checksum() of the compressed save; missing on slots written before v12. */
  checksum?: string;
  /** What the title screen's skyline prints (coverWorld.ts); missing on older cards. */
  cover?: CoverMeta;
}

export const STORAGE_FULL =
  'Storage full. Export your save as a code, then delete a slot and try again.';
/** The browser refused the write for some other reason than room. */
export const SAVE_FAILED =
  'Your game could not be saved. Export your save as a code, then close the game and open it again.';
export const SAVE_DAMAGED = 'That save is damaged and cannot be loaded.';

const PREFIX = 'frontierlab.';
const metaKey = (slot: SlotId) => `${PREFIX}meta.${slot}`;
const PREFS_KEY = `${PREFIX}prefs`;
const store = localStore;

/** Told after every save that lands in a slot (cloud backup listens, src/app/saves/cloud.ts). */
const written: (() => void)[] = [];
export function onSlotWritten(fn: () => void): void {
  written.push(fn);
}
function tellWritten(): void {
  for (const fn of written) {
    try {
      fn();
    } catch {
      // A listener's trouble never fails a save.
    }
  }
}

/** The slot card record for a game as it is now. */
export function slotMetaFor(slot: SlotId, state: GameState): SaveMeta {
  return {
    slot,
    bankName: state.meta.bankName,
    monogram: state.meta.monogram,
    brandInk: state.meta.brandInk,
    logoShape: state.meta.logoShape,
    date: gameDate(state.meta.startDate, state.clock.day),
    day: state.clock.day,
    cash: state.company.cash,
    savedAt: Date.now(),
    cover: coverMetaFor(state),
  };
}

/** What to tell the player when a write throws: full only when the browser says it is. */
function writeError(e: unknown): string {
  const { name, message } = (e ?? {}) as Partial<Error>;
  return /quota/i.test(`${name} ${message}`) ? STORAGE_FULL : SAVE_FAILED;
}

/**
 * Stores an already compressed save (compressToUTF16 of serialize(state)) and
 * its card. The weekly autosave compresses off the main thread and then calls
 * this (src/app/saves/autosave.ts). `skipIf` sees the slot's card just before
 * the write, after every earlier save has landed, and can cancel it. The data
 * goes in first and the card last, so a card's checksum always describes data
 * that is really there. Resolves to an error message, or null.
 */
export function writeSlot(
  slot: SlotId,
  compressed: string,
  meta: SaveMeta,
  skipIf?: (stored: SaveMeta | null) => boolean,
): Promise<string | null> {
  return withSlotStore(SLOTS, async (data) => {
    const ls = store();
    if (!data || !ls) return 'Saving is unavailable in this browser.';
    if (skipIf?.(slotMeta(slot))) return null;
    let previous: string | null;
    try {
      previous = await data.get(slot);
      await data.put(slot, compressed);
    } catch (e) {
      return writeError(e);
    }
    try {
      ls.setItem(metaKey(slot), JSON.stringify({ ...meta, checksum: checksum(compressed) }));
      tellWritten();
      return null;
    } catch (e) {
      // Put the old save back so the slot's card and checksum still match it.
      try {
        if (previous === null) await data.remove(slot);
        else await data.put(slot, previous);
      } catch {
        // Nothing more to do; the load-time checksum will flag the slot.
      }
      return writeError(e);
    }
  });
}

/** Loads a slot. Rejects with a readable message if it's missing or broken. */
export async function loadFromSlot(slot: SlotId): Promise<GameState> {
  // Read the card inside the queue too, so it matches the data after any save in flight.
  const { raw, expected } = await withSlotStore(SLOTS, async (data) => ({
    raw: data ? await data.get(slot).catch(() => null) : null,
    expected: slotMeta(slot)?.checksum,
  }));
  if (!raw) throw new Error('That save slot is empty.');
  if (expected !== undefined && checksum(raw) !== expected) throw new Error(SAVE_DAMAGED);
  const json = decompressFromUTF16(raw);
  if (!json) throw new Error(SAVE_DAMAGED);
  // The simulation comes only now, so listing the slots never waits for it.
  const { deserialize } = await import('./serialize');
  return deserialize(json);
}

/**
 * A slot's stored data as it is (compressed), with the checksum its card
 * gives, or null when the slot is empty or doesn't match its card. Cloud
 * backup turns it into a save code without loading the game.
 */
export async function readSlotRaw(slot: SlotId): Promise<string | null> {
  const { raw, expected } = await withSlotStore(SLOTS, async (data) => ({
    raw: data ? await data.get(slot).catch(() => null) : null,
    expected: slotMeta(slot)?.checksum,
  }));
  if (!raw || (expected !== undefined && checksum(raw) !== expected)) return null;
  return raw;
}

export function slotMeta(slot: SlotId): SaveMeta | null {
  try {
    const raw = store()?.getItem(metaKey(slot));
    return raw ? (JSON.parse(raw) as SaveMeta) : null;
  } catch {
    return null;
  }
}

export function allSlotMeta(): Record<SlotId, SaveMeta | null> {
  return { auto: slotMeta('auto'), '1': slotMeta('1'), '2': slotMeta('2'), '3': slotMeta('3') };
}

/** Empties a slot. Its card goes at once; the data follows. */
export function deleteSlot(slot: SlotId): Promise<void> {
  try {
    store()?.removeItem(metaKey(slot));
  } catch {
    // Nothing to do: storage is unavailable.
  }
  return withSlotStore(SLOTS, async (data) => {
    await data?.remove(slot).catch(() => undefined);
  });
}

/**
 * Whether a card's time is still to come: it was written while the phone's clock
 * was ahead, so it says nothing about being newer than a save made now.
 */
export const savedAhead = (m: SaveMeta): boolean => m.savedAt > Date.now();

/** The most recently written slot, for Continue. Cards from a clock that was ahead come last. */
export function latestSlot(): SaveMeta | null {
  return (
    Object.values(allSlotMeta())
      .filter((m): m is SaveMeta => m !== null)
      .sort(
        (a, b) => Number(savedAhead(a)) - Number(savedAhead(b)) || b.savedAt - a.savedAt,
      )[0] ?? null
  );
}

/** Player preferences applied to new games (edited from the title's Settings). */
export function loadPrefs(): Partial<Settings> {
  try {
    const raw = store()?.getItem(PREFS_KEY);
    return raw ? (JSON.parse(raw) as Partial<Settings>) : {};
  } catch {
    return {};
  }
}

export function savePrefs(prefs: Partial<Settings>): void {
  try {
    store()?.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Preferences are a convenience; ignore storage failures.
  }
}

const COVER_INDEX_KEY = `${PREFIX}coverCityIndex`;

/** Which city the title cover shows a new player this launch (docs/COVER_SCREEN.md §4.1). */
export function loadCoverIndex(): number {
  try {
    const n = Number(store()?.getItem(COVER_INDEX_KEY) ?? 0);
    return Number.isInteger(n) && n >= 0 ? n : 0;
  } catch {
    return 0;
  }
}

export function saveCoverIndex(index: number): void {
  try {
    store()?.setItem(COVER_INDEX_KEY, String(index));
  } catch {
    // A convenience only; ignore storage failures.
  }
}

const TUTORIAL_SEEN_KEY = `${PREFIX}tutorialSeen`;

/** Whether this browser has finished or skipped the tutorial before (SCREENS §27). */
export function loadTutorialSeen(): boolean {
  try {
    return store()?.getItem(TUTORIAL_SEEN_KEY) === '1';
  } catch {
    return false;
  }
}

/** Remembers (or forgets, for "show it again") that the tutorial was seen. */
export function saveTutorialSeen(seen: boolean): void {
  try {
    if (seen) store()?.setItem(TUTORIAL_SEEN_KEY, '1');
    else store()?.removeItem(TUTORIAL_SEEN_KEY);
  } catch {
    // A convenience only; ignore storage failures.
  }
}

const DEV_TOOLS_KEY = `${PREFIX}devTools`;

/** Whether this browser shows the developer tools in Settings (SCREENS §26). */
export function loadDevTools(): boolean {
  try {
    return store()?.getItem(DEV_TOOLS_KEY) === '1';
  } catch {
    return false;
  }
}

/** Switches the developer tools on or off for this browser. */
export function saveDevTools(on: boolean): void {
  try {
    if (on) store()?.setItem(DEV_TOOLS_KEY, '1');
    else store()?.removeItem(DEV_TOOLS_KEY);
  } catch {
    // A convenience only; ignore storage failures.
  }
}

const LAST_BACKUP_KEY = `${PREFIX}lastBackup`;

/**
 * When this browser last backed up a game (a save code copied or shared, or a
 * backup file saved), in ms since 1970; null if never. Kept on this device
 * only, not in the save, so loading another game doesn't reset it.
 */
export function loadLastBackup(): number | null {
  try {
    const n = Number(store()?.getItem(LAST_BACKUP_KEY));
    return Number.isFinite(n) && n > 0 ? n : null;
  } catch {
    return null;
  }
}

/** Remembers that a backup was made just now. */
export function markBackedUp(now = Date.now()): void {
  try {
    store()?.setItem(LAST_BACKUP_KEY, String(now));
  } catch {
    // A convenience only; ignore storage failures.
  }
}

/**
 * The Play counts switch (src/app/analytics.ts, Settings › Help and about).
 * Holds "off" only while switched off; switching back on removes it, so nothing
 * is stored while it is on. Like frontierlab.cloud it belongs to this device:
 * never in a save, a save code, a backup file or the cloud copy.
 */
export const PLAY_COUNTS_KEY = `${PREFIX}analytics`;

/** False only when the player has switched Play counts off on this device. */
export function loadPlayCounts(): boolean {
  try {
    return store()?.getItem(PLAY_COUNTS_KEY) !== 'off';
  } catch {
    return true;
  }
}

/** Switches Play counts on (forgets the choice) or off (remembers "off"). */
export function savePlayCounts(on: boolean): void {
  try {
    if (on) store()?.removeItem(PLAY_COUNTS_KEY);
    else store()?.setItem(PLAY_COUNTS_KEY, 'off');
  } catch {
    // Storage blocked: the switch still holds for this visit (src/app/analytics.ts).
  }
}
