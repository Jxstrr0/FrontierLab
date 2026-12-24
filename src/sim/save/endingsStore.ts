// The endings found on this device (race update R5): what the shelf on the title
// screen shows. Not a save: never in a save, a code, a backup file or the cloud
// copy. Reading and writing never throw.
import { ENDINGS, type EndingId } from '../../data/endings';
import { localStore } from './slotData';

const KEY = 'frontierlab.endings';

/** Ending ids found so far, in the order they were found. */
export function storedEndings(): EndingId[] {
  try {
    const raw: unknown = JSON.parse(localStore()?.getItem(KEY) ?? '[]');
    if (!Array.isArray(raw)) return [];
    const good = raw.filter(
      (x): x is EndingId => typeof x === 'string' && Object.hasOwn(ENDINGS, x),
    );
    return [...new Set(good)];
  } catch {
    return [];
  }
}

/** Puts an ending on the shelf; true the first time it is found here. */
export function keepEnding(id: EndingId): boolean {
  const have = storedEndings();
  if (have.includes(id)) return false;
  try {
    localStore()?.setItem(KEY, JSON.stringify([...have, id]));
  } catch {
    // A full or blocked store: the ending still shows, the shelf just forgets it.
  }
  return true;
}
