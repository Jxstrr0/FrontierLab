// Web Worker for cloud backup (src/app/saves/cloud.ts): turns a stored slot
// into a save code off the main thread. A ten-year game's code is about a
// million characters, which takes long enough to pack on a phone to stall
// the game for a moment.
import { slotToCode } from '../../sim/save/cloudCode';

self.onmessage = (e: MessageEvent<{ id: number; raw: string }>) => {
  self.postMessage({ id: e.data.id, code: slotToCode(e.data.raw) });
};
