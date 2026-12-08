// Cloud backup (Kelbo, 8 December 2026: free cloud saves in every Longlight
// game): a copy of the latest save kept online, so a game survives a lost
// phone or a cleared browser. Off until the player switches it on in Saves,
// so the game still makes no network call unless the player asks for one.
// Adapted from Hull-Down src/persist/cloud.ts (8 December 2026).
//
// Server: Longlight's cloud saves Worker at saves.longlight.games (source and
// tests in Jxstrr0/Kelbo.Website, .github/worker/saves.js). PUT
// /v1/frontierlab/<cloud code> with { savedAt, code }; GET the same address
// brings it back. The copy is the save code of the most recently written slot
// (the game Continue opens), the same text Create save code gives. The Worker
// only checks it looks like a Frontier Lab code: Restore runs it through
// importCode, with every check a pasted code gets, before it is played.
//
// The cloud code is the only key to the copy, so it lives on this device only
// (frontierlab.cloud, src/sim/save/cloudStore.ts): never in a save, a save
// code or a backup file, and never sent in a body (the Worker files copies
// under a hash of it).
import {
  cleanCloudCode,
  fingerprint,
  isTime,
  newCloudCode,
  readCloudState,
  slotToCode,
  type CloudState,
} from '../../sim/save/cloudCode';
import { latestSlot, loadCloudText, onSlotWritten, readSlotRaw, saveCloudText } from '../saves';

const URL_BASE = 'https://saves.longlight.games/v1/frontierlab/';
/** Quiet time after a save before a copy goes up (the autosave runs every game week). */
const WAIT_MS = 60_000;
const RETRY_MS = 120_000;
/** A request sent as the page closes may carry about 64 KB at most. */
const KEEPALIVE_MAX = 60_000;
const MIN_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

export type CloudFind = { ok: true; code: string; savedAt: number } | { ok: false; reason: string };

/** What the player reads (Canadian spelling). */
export const CLOUD_TEXT = {
  status: { off: 'Off', on: 'On', offline: 'Offline', failed: 'Not sent' },
  info: {
    off: 'Keeps a copy of your latest save online, so your lab survives a lost phone. Only the game is sent, under a private cloud code, with nothing about you.',
    offWithCode: 'Off. Your cloud code below still holds the last copy that went up.',
    offline: "Offline. It backs up once you're connected again.",
    big: 'This save is too big for cloud backup. Save a backup file instead.',
    failed: "The last copy didn't go through. It tries again by itself.",
    keep: "Keep your cloud code somewhere safe, like a note or a screenshot. It's the only way to bring your lab back on a new phone.",
    soon: 'It starts with your next save.',
  },
  badCode: 'A cloud code has 16 letters and numbers, like K7QF-2MXP-9WCD-HT4R.',
  notFound: 'Nothing is saved under that code. Check it against the other phone.',
  unreadable: "The copy under that code couldn't be read.",
  findOffline: "You're offline. Connect and try again.",
  noAnswer: "The cloud didn't answer. Try again in a minute.",
};

const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;

function ago(at: number): string {
  const ms = Date.now() - at;
  if (ms < MIN_MS) return 'just now';
  if (ms < HOUR_MS) return `${Math.round(ms / MIN_MS)} min ago`;
  if (ms < DAY_MS) return `${Math.round(ms / HOUR_MS)} h ago`;
  return `on ${new Date(at).toLocaleDateString('en-CA')}`;
}

// --- The latest slot as a save code, packed in a Web Worker -----------------

let worker: Worker | null | undefined;
let nextId = 0;
const waiting = new Map<number, (code: string | null) => void>();

function pack(raw: string): Promise<string | null> {
  if (worker === undefined) {
    try {
      worker = new Worker(new URL('./cloudWorker.ts', import.meta.url), { type: 'module' });
      worker.onmessage = (e: MessageEvent<{ id: number; code: string | null }>) => {
        waiting.get(e.data.id)?.(e.data.code);
        waiting.delete(e.data.id);
      };
      worker.onerror = () => {
        worker?.terminate();
        worker = null;
        for (const done of waiting.values()) done(null);
        waiting.clear();
      };
    } catch {
      worker = null;
    }
  }
  if (!worker) return Promise.resolve(slotToCode(raw));
  const id = ++nextId;
  const w = worker;
  return new Promise((resolve) => {
    waiting.set(id, resolve);
    w.postMessage({ id, raw });
  });
}

/** The last slot packed, so an unchanged slot isn't packed again. */
let packed: { key: string; code: string } | null = null;

/** The save code of the most recently written slot, or null when there is none. */
async function latestCode(): Promise<string | null> {
  const meta = latestSlot();
  if (!meta) return null;
  const key = `${meta.slot}:${meta.checksum ?? meta.savedAt}`;
  if (packed?.key === key) return packed.code;
  const raw = await readSlotRaw(meta.slot);
  const code = raw ? await pack(raw) : null;
  if (code) packed = { key, code };
  return code;
}

// --- The cloud itself --------------------------------------------------------

export class Cloud {
  private s: CloudState | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private dirty = false;
  private force = false;
  /** '', 'offline', 'failed' or 'big' */
  error = '';
  /** An open screen that shows the cloud's state sets this to redraw itself. */
  onChange: (() => void) | null = null;

  constructor(private readonly backup: () => Promise<string | null>) {
    if (typeof window === 'undefined') return;
    window.addEventListener('pagehide', () => {
      if (this.dirty) void this.send(true);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.dirty) void this.send(true);
    });
    window.addEventListener('online', () => {
      if (this.dirty) void this.send(false);
    });
  }

  get state(): CloudState {
    if (!this.s) this.s = readCloudState(loadCloudText());
    return this.s;
  }

  private store(): void {
    saveCloudText(JSON.stringify(this.state));
  }

  private tell(): void {
    try {
      this.onChange?.();
    } catch {
      // A screen that can't redraw never stops a backup.
    }
  }

  /** A save just landed: a copy goes up once things go quiet. */
  soon(): void {
    if (!this.state.on) return;
    this.dirty = true;
    if (this.timer === undefined) this.timer = setTimeout(() => void this.send(false), WAIT_MS);
  }

  setOn(on: boolean): void {
    this.state.on = on;
    this.error = '';
    this.store();
    if (on) {
      this.dirty = true;
      void this.send(false);
    }
    this.tell();
  }

  /** "Back up now": send even an unchanged save. */
  now(): void {
    this.force = true;
    this.dirty = true;
    void this.send(false);
  }

  async send(leaving: boolean): Promise<void> {
    clearTimeout(this.timer);
    this.timer = undefined;
    const c = this.state;
    if (!c.on || (!this.dirty && !this.force)) return;
    if (this.sending) {
      if (!leaving) this.timer = setTimeout(() => void this.send(false), WAIT_MS);
      return;
    }
    let code: string | null;
    try {
      code = await this.backup();
    } catch {
      code = null;
    }
    if (!code) {
      this.dirty = false;
      this.force = false;
      this.tell();
      return;
    }
    const fp = fingerprint(code);
    if (fp === c.fp && !this.force) {
      this.dirty = false;
      return;
    }
    if (leaving && code.length > KEEPALIVE_MAX) return; // too big to go as the page closes: it goes next time
    if (!c.code) {
      c.code = newCloudCode();
      this.store();
    }
    this.dirty = false;
    this.sending = true;
    const was = this.force;
    this.force = false;
    try {
      const r = await fetch(URL_BASE + c.code, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAt: Date.now(), code }),
        keepalive: leaving,
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (r.status === 413) this.error = 'big';
      else if (!r.ok) throw new Error(`cloud ${r.status}`);
      else {
        c.last = Date.now();
        c.fp = fp;
        this.error = '';
        this.store();
      }
    } catch {
      this.dirty = true;
      this.force = was;
      this.error = offline() ? 'offline' : 'failed';
      if (!leaving) this.timer = setTimeout(() => void this.send(false), RETRY_MS);
    } finally {
      this.sending = false;
      this.tell();
    }
  }

  /** Fetches the copy filed under a typed cloud code. It is someone else's data until importCode has checked it. */
  async find(text: string): Promise<CloudFind> {
    const code = cleanCloudCode(text);
    if (!code) return { ok: false, reason: CLOUD_TEXT.badCode };
    try {
      const r = await fetch(URL_BASE + code, {
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
      });
      if (r.status === 404) return { ok: false, reason: CLOUD_TEXT.notFound };
      if (!r.ok) throw new Error(`cloud ${r.status}`);
      const data: unknown = await r.json();
      const d = (data && typeof data === 'object' && !Array.isArray(data) ? data : {}) as Record<
        string,
        unknown
      >;
      if (typeof d.code !== 'string' || !d.code)
        return { ok: false, reason: CLOUD_TEXT.unreadable };
      const savedAt = isTime(d.savedAt) ? Math.min(d.savedAt, Date.now()) : Date.now();
      return { ok: true, code: d.code, savedAt };
    } catch {
      return { ok: false, reason: offline() ? CLOUD_TEXT.findOffline : CLOUD_TEXT.noAnswer };
    }
  }

  /** After a cloud copy has been checked and loaded: this device backs up to that code from now on. */
  adopt(text: string, savedAt: number, copy: string): void {
    const code = cleanCloudCode(text);
    if (!code) return;
    // The game running now is the copy in the cloud: nothing to send until it changes.
    this.s = { code, on: true, last: savedAt, fp: fingerprint(copy) };
    this.dirty = false;
    this.error = '';
    this.store();
    this.tell();
  }

  /** One short word or two for the heading: "Off", "Backed up 3 min ago". */
  status(): string {
    const c = this.state;
    if (!c.on) return CLOUD_TEXT.status.off;
    if (this.error === 'offline') return CLOUD_TEXT.status.offline;
    if (this.error) return CLOUD_TEXT.status.failed;
    return c.last ? `Backed up ${ago(c.last)}` : CLOUD_TEXT.status.on;
  }

  /** The line under the heading. */
  info(): string {
    const c = this.state;
    if (!c.on) return c.code ? CLOUD_TEXT.info.offWithCode : CLOUD_TEXT.info.off;
    if (this.error === 'offline') return CLOUD_TEXT.info.offline;
    if (this.error === 'big') return CLOUD_TEXT.info.big;
    if (this.error) return CLOUD_TEXT.info.failed;
    return c.code ? CLOUD_TEXT.info.keep : CLOUD_TEXT.info.soon;
  }
}

/** The one cloud for this page. Every save that lands in a slot nudges it. */
export const cloud = new Cloud(latestCode);
onSlotWritten(() => cloud.soon());
