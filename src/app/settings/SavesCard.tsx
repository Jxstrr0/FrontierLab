// The Saves card at the top of Settings, in the layout every Longlight game
// shares (owner's call, 2026-12-08; each game keeps its own look): On this
// phone, Backup code and Cloud backup, each with its state, under a badge that
// says how many places the game is kept. A row opens that part of the Saves
// screen. It only reads what the save screens already keep.
import { useEffect, useState } from 'preact/hooks';
import { allSlotMeta, loadLastBackup, SLOTS } from '../saves';
import { cloud } from '../saves/cloud';
import { savesBack, savesPart, type SavesPart } from '../saves/savesNav';
import { openPanel, screen } from '../store';

const DAY_MS = 86_400_000;
/** A backup counts as a place the game is kept for this long. */
const BACKUP_FRESH_DAYS = 30;

function made(last: number | null, now: number): string {
  if (last === null) return 'Not made yet';
  const days = Math.floor((now - last) / DAY_MS);
  return days < 1 ? 'Made today' : days < 2 ? 'Made yesterday' : `Made ${days} days ago`;
}

export function SavesCard(p: { inGame: boolean }) {
  const [, redraw] = useState(0);
  // The cloud tells an open screen when its state changes; hand it back on the way out.
  useEffect(() => {
    const before = cloud.onChange;
    cloud.onChange = () => {
      before?.();
      redraw((n) => n + 1);
    };
    return () => {
      cloud.onChange = before;
    };
  }, []);

  const now = Date.now();
  const last = loadLastBackup();
  const c = cloud.state;
  const cloudOk = c.on && !cloud.error;
  const places =
    1 + (last !== null && now - last < BACKUP_FRESH_DAYS * DAY_MS ? 1 : 0) + (cloudOk ? 1 : 0);
  const metas = allSlotMeta();
  const used = SLOTS.filter((s) => metas[s] !== null).length;

  const open = (part: SavesPart) => {
    savesPart.value = part;
    if (p.inGame) openPanel({ type: 'saves' });
    else {
      savesBack.value = 'settings';
      screen.value = 'saves';
    }
  };
  const row = (part: SavesPart, name: string, now: string, warn: boolean) => (
    <button type="button" class="msv-row" onClick={() => open(part)}>
      <span>
        <b>{name}</b>
        <small class={warn ? 'is-warn' : undefined}>{now}</small>
      </span>
    </button>
  );

  return (
    <section class="msv" aria-label="Saves">
      <div class="msv-head">
        <h3>Saves</h3>
        <span class={`msv-badge ${places > 1 ? 'is-ok' : 'is-warn'}`}>
          {places > 1 ? `Safe in ${places} places` : 'Only on this phone'}
        </span>
      </div>
      {row(
        'phone',
        'On this phone',
        `Autosave and ${SLOTS.length - 1} slots · ${used} in use`,
        false,
      )}
      {row('code', 'Backup code', made(last, now), last === null)}
      {row(
        'cloud',
        'Cloud backup',
        c.on ? cloud.status() : 'Off · keeps a free copy online',
        !cloudOk,
      )}
    </section>
  );
}
