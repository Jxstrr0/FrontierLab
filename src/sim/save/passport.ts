// The Longlight Passport stamp (https://longlight.games/passport), a studio
// piece. The Passport collects a small stamp from every Longlight game: its id,
// version and a few headline numbers. This builds Frontier Lab's from the game
// and keeps it in localStorage under `frontierlab.passport`, where the bridge
// page (public/passport-stamp.html) reads it when the Passport opens that page
// in a hidden frame. Settings › Help and about › Longlight Passport sends the
// same stamp by link (src/app/settings/PassportSetting.tsx).
//
// Numbers only: never the lab's name, the founder's name, the seed or anything
// from the save. The stamp is not a save: it is rebuilt after every save, and it
// is never in a save code, a backup file or the cloud copy.
//
// passportStamp.ts beside this file is the studio kit, copied unchanged from
// Kelbo.Website passport/kit (2026-12-11). It lives in src/sim/save/ rather
// than src/ because its saveStamp writes localStorage, which only this folder
// may touch (CLAUDE.md); it is left out of lint and Prettier so it stays a
// byte-for-byte copy.
import { WEEKS_PER_YEAR } from '../../config/balance';
import { endingOf } from '../endings';
import { storedEndings } from './endingsStore';
import { companyArr } from '../arr';
import type { GameState } from '../state';
import { labCustomers } from '../underwriting';
import { companyValuation } from '../valuation';
import { makeStamp, saveStamp, type PassportStamp, type PassportStat } from './passportStamp';
import { localStore } from './slotData';

export { openPassport, passportSupported, type PassportStamp } from './passportStamp';

/** Frontier Lab's id in the Passport's registry. */
export const PASSPORT_GAME = 'frontierlab';
/** Where the stamp lives on this device (Kelbo.Website .github/PASSPORT.md §4). */
export const PASSPORT_KEY = 'frontierlab.passport';

/** A whole, non-negative number for the stamp (a broken figure shows as 0). */
const whole = (v: number): number => (Number.isFinite(v) && v > 0 ? Math.round(v) : 0);

/**
 * The stamp for a game as it is now, or null if the kit refuses it. `ver` is
 * the game's version; `updated` (YYYY-MM-DD) defaults to today on this device.
 */
/** Finishing a career: any ending of the race, never a bankruptcy (race R5). */
const finished = (state: GameState): boolean =>
  endingOf(state) !== undefined || storedEndings().length > 0;

export function passportStampFor(
  state: GameState,
  ver: string = __APP_VERSION__,
  updated?: string,
): PassportStamp | null {
  const unit = state.settings.currency;
  const offices = Object.values(state.branches).filter((b) => b.status === 'open').length;
  const year = Math.floor(Math.max(0, state.clock.week) / WEEKS_PER_YEAR) + 1;
  const listed = state.stock.status === 'public';
  const stats: PassportStat[] = [
    { id: 'company_value', label: 'Company value', value: whole(companyValuation(state)), unit },
    { id: 'arr', label: 'Annual recurring revenue', value: whole(companyArr(state)), unit },
    { id: 'customers', label: 'Customers', value: whole(labCustomers(state)) },
    { id: 'offices', label: 'Sales offices', value: offices },
    { id: 'models', label: 'Models trained', value: whole(state.training.generation) },
    { id: 'milestones', label: 'Milestones reached', value: Object.keys(state.milestones).length },
  ];
  return makeStamp({
    game: PASSPORT_GAME,
    ver,
    headline: `Year ${year} of the lab, ${listed ? 'listed on the exchange' : 'privately held'}`,
    stats,
    ...(finished(state) ? { flags: ['career_complete'] } : {}),
    ...(updated ? { updated } : {}),
  });
}

/**
 * Builds the stamp and keeps it on this device, for the bridge page. Called
 * after every save (storage.ts saveToSlot, the weekly autosave) and by the
 * Passport button just before it opens the link. Never throws, so it can't
 * fail a save. Returns the stamp it kept (null if none could be made).
 */
export function keepPassportStamp(state: GameState): PassportStamp | null {
  try {
    const stamp = passportStampFor(state);
    if (stamp) saveStamp(PASSPORT_KEY, stamp);
    return stamp;
  } catch {
    return null;
  }
}

/** The stamp the last save kept on this device, if it is a good Frontier Lab stamp. */
export function storedPassportStamp(): PassportStamp | null {
  try {
    const raw = localStore()?.getItem(PASSPORT_KEY);
    const o = raw ? (JSON.parse(raw) as Partial<PassportStamp>) : null;
    if (!o || o.game !== PASSPORT_GAME || typeof o.ver !== 'string' || !Array.isArray(o.stats)) {
      return null;
    }
    // Checked again by the kit, so a damaged key never goes out in a link.
    return makeStamp({
      game: PASSPORT_GAME,
      ver: o.ver,
      stats: o.stats,
      ...(o.headline ? { headline: o.headline } : {}),
      ...(o.flags ? { flags: o.flags } : {}),
      ...(o.updated ? { updated: o.updated } : {}),
    });
  } catch {
    return null;
  }
}
