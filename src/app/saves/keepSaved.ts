// Saves between the weekly autosaves. The game used to be written only as a week
// closed, so a reload, or a phone closing the page in the background, lost every
// decision made since. Now it is also written a moment after a decision (off the
// main thread, like the weekly one) and at once when the page is hidden, which is
// the last moment we are sure of. It only ever moves the autosave forward.
import { KEEP_SAVED_MS } from '../../config/saveLimits';
import type { GameState } from '../../sim/state';
import { hasCrashed } from '../crash';
import { isDaily, keepDaily, saveCurrent } from '../replay/replay';
import { slotMeta, type SaveMeta } from '../saves';
import { decided, peekGame, rev } from '../store';
import { autosave } from './autosave';
import { reportSaveError } from './saveError';

/**
 * Whether the autosave slot may take this game before its week closes: only if
 * the slot is empty, or holds this same lab no further on. So opening an older
 * save, or another lab, for a look leaves the autosave alone until you play a
 * week of it, as before, and a tab left behind never writes over a newer one.
 */
export function movesAutosaveOn(
  state: Pick<GameState, 'meta' | 'clock'>,
  changedAt: number,
  stored: SaveMeta | null,
): boolean {
  if (!stored) return true;
  return (
    stored.bankName === state.meta.bankName &&
    stored.monogram === state.meta.monogram &&
    stored.day <= state.clock.day &&
    stored.savedAt < changedAt
  );
}

/** Starts keeping the game on screen saved; returns the stop. */
export function keepSaved(): () => void {
  let changedAt = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const unwatchChanges = rev.subscribe(() => {
    changedAt = Date.now();
  });
  /** The game, when it should be written now. */
  const due = (): GameState | null => {
    const s = peekGame();
    if (!s || s.flags.gameOver || hasCrashed()) return null;
    return isDaily(s) || movesAutosaveOn(s, changedAt, slotMeta('auto')) ? s : null;
  };
  const soon = () => {
    const s = due();
    if (!s) return;
    if (isDaily(s)) void keepDaily(s);
    else autosave(s, reportSaveError);
  };
  let first = true;
  const unwatchDecisions = decided.subscribe(() => {
    // A signal calls back once on subscribing; nothing has been decided yet.
    if (first) return void (first = false);
    clearTimeout(timer);
    timer = setTimeout(soon, KEEP_SAVED_MS);
  });
  const onHide = () => {
    if (!document.hidden) return;
    clearTimeout(timer);
    const s = due();
    if (s) void saveCurrent(s).then((err) => err && reportSaveError(err));
  };
  document.addEventListener('visibilitychange', onHide);
  return () => {
    clearTimeout(timer);
    unwatchChanges();
    unwatchDecisions();
    document.removeEventListener('visibilitychange', onHide);
  };
}
