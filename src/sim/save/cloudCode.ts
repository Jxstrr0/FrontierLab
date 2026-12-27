// Cloud backup's pure parts (src/app/saves/cloud.ts): the cloud code, its
// check, a change fingerprint, reading this browser's cloud settings, and
// turning a stored slot into a save code. No storage, no network, no clock,
// so they run in tests and in the cloud's Web Worker.
// Adapted from Hull-Down src/persist/cloud.ts (8 December 2026).
import { compressToEncodedURIComponent, decompressFromUTF16 } from 'lz-string';
import { SCHEMA_VERSION } from '../state';

const ABC = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // no 0, 1, I, L or O to misread
const MAX_TIME = 8.64e15;

export interface CloudState {
  code: string | null;
  on: boolean;
  last: number;
  /** Fingerprint of the last copy this device knows is up there. */
  fp: string;
  /**
   * Copies sent whose answer hasn't come back, newest last. Any of them may have landed, even
   * after a later look: one sent as the page closed can arrive once the game is open again.
   */
  tries?: string[];
}
export const MAX_TRIES = 4;

/** A typed or stored cloud code, tidied to its 16 letters, or null if it isn't one. */
export function cleanCloudCode(text: unknown): string | null {
  const c = (typeof text === 'string' ? text : '').toUpperCase().replace(/[^0-9A-Z]/g, '');
  return c.length === 16 && [...c].every((ch) => ABC.includes(ch)) ? c : null;
}

/** "K7QF2MXP9WCDHT4R" -> "K7QF-2MXP-9WCD-HT4R" */
export const showCloudCode = (code: string): string => code.replace(/(.{4})(?=.)/g, '$1-');

/** 16 letters and numbers, about 79 bits, so nobody can guess one. */
export function newCloudCode(
  random: (n: number) => Uint8Array = (n) => crypto.getRandomValues(new Uint8Array(n)),
): string {
  let out = '';
  while (out.length < 16) {
    // 248 = 8 x 31: every letter equally likely.
    for (const b of random(24)) if (b < 248 && out.length < 16) out += ABC[b % 31];
  }
  return out;
}

/** cyrb128: spots a change, nothing more (the Worker checks every copy on its own). */
export function fingerprint(str: string): string {
  let h1 = 1779033703,
    h2 = 3144134277,
    h3 = 1013904242,
    h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4;
  h2 ^= h1;
  h3 ^= h1;
  h4 ^= h1;
  return [h1, h2, h3, h4].map((h) => (h >>> 0).toString(16).padStart(8, '0')).join('');
}

export const isTime = (v: unknown): v is number =>
  typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= MAX_TIME;

/** This browser's cloud settings from storage text; anything odd reads as "off, no code". */
export function readCloudState(raw: string | null): CloudState {
  let o: unknown;
  try {
    o = JSON.parse(raw ?? 'null');
  } catch {
    o = null;
  }
  const r = (o && typeof o === 'object' && !Array.isArray(o) ? o : {}) as Record<string, unknown>;
  const hex = (v: unknown) =>
    typeof v === 'string' ? v.replace(/[^0-9a-f]/g, '').slice(0, 32) : '';
  // Before 1.2.4.0 only one was kept, as `tryFp`.
  const tries = (Array.isArray(r.tries) ? r.tries : [r.tryFp])
    .map(hex)
    .filter(Boolean)
    .slice(-MAX_TRIES);
  return {
    code: cleanCloudCode(r.code),
    on: r.on === true,
    last: isTime(r.last) ? r.last : 0,
    fp: hex(r.fp),
    ...(tries.length > 0 && { tries }),
  };
}

/**
 * A slot's stored data (compressToUTF16 of the saved game) as the save code
 * exportCode would give for it, without parsing or migrating the game: the
 * code carries the schema version the save itself was written at, so
 * importCode brings an older slot up to date as it would a pasted code.
 * Null if the data can't be unpacked.
 */
export function slotToCode(raw: string): string | null {
  const json = decompressFromUTF16(raw);
  if (!json) return null;
  const m = /^\{"schemaVersion":(\d+)[,}]/.exec(json);
  const version = m ? Number(m[1]) : SCHEMA_VERSION;
  return `FL${version}:${compressToEncodedURIComponent(json)}`;
}
