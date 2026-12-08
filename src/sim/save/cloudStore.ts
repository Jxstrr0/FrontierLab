// This browser's cloud backup settings (src/app/saves/cloud.ts): the switch,
// the cloud code and when the last copy went up, as one small JSON text under
// `frontierlab.cloud`. Kept on this device only: never in a save, a save code
// or a backup file, and never sent. Only src/sim/save may touch browser
// storage (CLAUDE.md), so the cloud reads and writes it through here.
import { localStore } from './slotData';

const CLOUD_KEY = 'frontierlab.cloud';

export function loadCloudText(): string | null {
  try {
    return localStore()?.getItem(CLOUD_KEY) ?? null;
  } catch {
    return null;
  }
}

export function saveCloudText(text: string): void {
  try {
    localStore()?.setItem(CLOUD_KEY, text);
  } catch {
    // Storage full or blocked: the switch still works for this visit.
  }
}
