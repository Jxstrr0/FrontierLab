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
//
// Two devices on one code (1.2.1.0): the copy holds one lab, and the last
// device to send used to win, so an old phone could put week 20 back over week
// 30. Now every send reads the copy first. If it isn't one this device sent or
// restored, nothing goes up: `error` is 'newer', `there` holds the copy, and the
// Saves screen shows both labs with Get that lab and Keep this one. A look that
// fails sends nothing. A send as the page closes looks too, so when the page
// goes before the answer comes, nothing goes up and the next save tries again.
//
// Two devices sending in the same moment (1.2.4.0): both can look before either
// sends. So a send says which copy it means to replace: `over`, the service's own
// time on the copy that look found, or 0 for none. If another copy got there
// first, the service writes nothing and answers 409, and the send looks once more
// and goes by the same rules.
import {
  cleanCloudCode,
  fingerprint,
  isTime,
  MAX_TRIES,
  newCloudCode,
  readCloudState,
  slotToCode,
  type CloudState,
} from '../../sim/save/cloudCode';
import { CLOUD_PAUSED_TOAST_MS } from '../../config/backup';
import { latestSlot, loadCloudText, onSlotWritten, readSlotRaw, saveCloudText } from '../saves';
import { notice, screen } from '../store';
import { showCloud } from './savesNav';

const URL_BASE = 'https://saves.longlight.games/v1/frontierlab/';
/** Quiet time after a save before a copy goes up (the autosave runs every game week). */
const WAIT_MS = 60_000;
const RETRY_MS = 120_000;
/** A request sent as the page closes may carry about 64 KB at most. */
const KEEPALIVE_MAX = 60_000;
const MIN_MS = 60_000;
const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
const REQUEST = {
  cache: 'no-store',
  credentials: 'omit',
  referrerPolicy: 'no-referrer',
} as const;

export type CloudFind = { ok: true; code: string; savedAt: number } | { ok: false; reason: string };

/** What the player reads (Canadian spelling). */
export const CLOUD_TEXT = {
  status: { off: 'Off', on: 'On', offline: 'Offline', failed: 'Not sent', newer: 'Paused' },
  info: {
    off: 'Keeps a copy of your latest save online, so your lab survives a lost phone. Only the game is sent, under a private cloud code, with nothing about you.',
    offWithCode: 'Off. Your cloud code below still holds the last copy that went up.',
    offline: "Offline. It backs up once you're connected again.",
    big: 'This save is too big for cloud backup. Save a backup file instead.',
    failed: "The last copy didn't go through. It tries again by itself.",
    newer:
      'Paused, because another device sent a different save to your cloud backup. Nothing goes up from here until you pick which lab to keep.',
    keep: "Keep your cloud code somewhere safe, like a note or a screenshot. It's the only way to bring your lab back on a new phone.",
    soon: 'It starts with your next save.',
  },
  pausedNotice: 'Cloud backup is paused. Another device sent a different save.',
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
  /** The settings text `s` was read from or written as, to notice another tab's change. */
  private text: string | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private sending = false;
  private dirty = false;
  private force = false;
  /** '', 'offline', 'failed', 'big' or 'newer' (paused: another device's lab is up there) */
  error = '';
  /** While paused: the other device's copy, untrusted until importCode has checked it. */
  there: { code: string; savedAt: number } | null = null;
  /** An open screen that shows the cloud's state sets this to redraw itself. */
  onChange: (() => void) | null = null;

  constructor(
    private readonly backup: () => Promise<string | null>,
    /** Tells the player, wherever they are, that backup has paused. */
    private readonly onPause: () => void = () => {},
  ) {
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
    // Another tab may have switched the cloud on, or picked a lab, since: its word is the
    // latest, and the next send looks at the copy again. No text means storage is out of reach.
    const text = loadCloudText();
    if (!this.s || (text !== null && text !== this.text)) {
      this.s = readCloudState(text);
      this.text = text;
      this.resume();
    }
    return this.s;
  }

  private store(): void {
    saveCloudText(JSON.stringify(this.s));
    this.text = loadCloudText();
  }

  private resume(): void {
    this.error = '';
    this.there = null;
  }

  private retryIn(ms: number): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => void this.send(false), ms);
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
    if (!this.state.on || this.error === 'newer') return;
    this.dirty = true;
    if (this.timer === undefined) this.timer = setTimeout(() => void this.send(false), WAIT_MS);
  }

  setOn(on: boolean): void {
    this.state.on = on;
    this.resume();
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

  /** "Keep this one": this device's lab goes up over the copy the player was shown. */
  keep(): void {
    const c = this.state;
    if (!this.there) return;
    // Only that copy may be replaced: the send looks again, and pauses again on a newer one.
    c.fp = fingerprint(this.there.code);
    this.resume();
    this.store();
    this.now();
    this.tell();
  }

  /**
   * Reads the copy up there before a send. Null when there is none. Throws when it can't be
   * read, so a send never goes ahead on a guess. `over` names that copy to the service; a very
   * old copy may have no time to name it by, and is then replaced without one.
   */
  private async look(
    code: string,
  ): Promise<{ code: string; savedAt: number; over?: number } | null> {
    const r = await fetch(URL_BASE + code, REQUEST);
    if (r.status === 404) return null;
    if (!r.ok) throw new Error(`cloud ${r.status}`);
    const d = (await r.json()) as {
      code?: unknown;
      savedAt?: unknown;
      receivedAt?: unknown;
    } | null;
    if (typeof d?.code !== 'string' || !d.code) throw new Error('cloud copy unreadable');
    const at = d.receivedAt;
    return {
      code: d.code,
      savedAt: isTime(d.savedAt) ? Math.min(d.savedAt, Date.now()) : 0,
      ...(isTime(at) && Number.isInteger(at) && at > 0 && { over: at }),
    };
  }

  async send(leaving: boolean): Promise<void> {
    clearTimeout(this.timer);
    this.timer = undefined;
    if (!this.state.on || (!this.dirty && !this.force) || this.error === 'newer') return;
    if (this.sending) {
      if (!leaving) this.retryIn(WAIT_MS);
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
    const c = this.state; // read after the wait: another tab may have made a code meanwhile
    if (!c.on || this.error === 'newer') return;
    const fp = fingerprint(code);
    if (fp === c.fp && !this.force) {
      this.dirty = false;
      this.error = ''; // a failed send no longer matters: this save is up there
      this.tell();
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
      if (!(await this.lookAndPut(c, code, fp, leaving))) {
        // Nothing went up and nothing was lost: start over with a fresh look, later.
        this.dirty = true;
        this.force = was;
        if (this.state.on) this.retryIn(WAIT_MS);
      }
    } catch {
      this.dirty = true;
      this.force = was;
      this.error = offline() ? 'offline' : 'failed';
      this.retryIn(RETRY_MS);
    } finally {
      this.sending = false;
      this.tell();
    }
  }

  /** One send: false when it has to start over. Throws when the service can't be reached. */
  private async lookAndPut(
    c: CloudState,
    code: string,
    fp: string,
    leaving: boolean,
  ): Promise<boolean> {
    for (const refused of [false, true]) {
      const there = await this.look(c.code!);
      // Switched off, restored, or changed in another tab while looking.
      if (this.state !== c || !c.on) return false;
      if (there) {
        const up = fingerprint(there.code);
        if (up !== c.fp && !c.tries?.includes(up) && up !== fp) {
          this.error = 'newer';
          this.there = { code: there.code, savedAt: there.savedAt };
          this.onPause();
          return true;
        }
        c.fp = up;
        if (up === fp) {
          this.sent(c, fp); // already up there
          return true;
        }
      }
      // Refused, yet the copy is this device's own (an earlier send that landed late).
      if (refused) return false;
      c.tries = [...(c.tries ?? []).filter((t) => t !== fp), fp].slice(-MAX_TRIES);
      this.store();
      const r = await fetch(URL_BASE + c.code, {
        ...REQUEST,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ savedAt: Date.now(), code, over: there ? there.over : 0 }),
        keepalive: leaving,
      });
      if (r.status === 409) continue; // another copy got there first: see whose it is
      if (r.status === 413) this.error = 'big';
      else if (!r.ok) throw new Error(`cloud ${r.status}`);
      else this.sent(c, fp);
      return true;
    }
    return false;
  }

  /** The copy with fingerprint `fp` is up there under `c`'s code. */
  private sent(c: CloudState, fp: string): void {
    const now = this.state;
    if (now.code === c.code) {
      now.last = Date.now();
      now.fp = fp;
      delete now.tries;
      this.error = '';
      this.store();
    }
    if (now !== c) {
      // A restore finished while this was on its way: send the lab in play again.
      this.dirty = true;
      this.retryIn(WAIT_MS);
    }
  }

  /** Fetches the copy filed under a typed cloud code. It is someone else's data until importCode has checked it. */
  async find(text: string): Promise<CloudFind> {
    const code = cleanCloudCode(text);
    if (!code) return { ok: false, reason: CLOUD_TEXT.badCode };
    try {
      const r = await fetch(URL_BASE + code, REQUEST);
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
    this.force = false;
    this.resume();
    this.store();
    this.tell();
  }

  /** One short word or two for the heading: "Off", "Backed up 3 min ago". */
  status(): string {
    const c = this.state;
    if (!c.on) return CLOUD_TEXT.status.off;
    if (this.error === 'offline') return CLOUD_TEXT.status.offline;
    if (this.error === 'newer') return CLOUD_TEXT.status.newer;
    if (this.error) return CLOUD_TEXT.status.failed;
    return c.last ? `Backed up ${ago(c.last)}` : CLOUD_TEXT.status.on;
  }

  /** The line under the heading. */
  info(): string {
    const c = this.state;
    if (!c.on) return c.code ? CLOUD_TEXT.info.offWithCode : CLOUD_TEXT.info.off;
    if (this.error === 'offline') return CLOUD_TEXT.info.offline;
    if (this.error === 'big') return CLOUD_TEXT.info.big;
    if (this.error === 'newer') return CLOUD_TEXT.info.newer;
    if (this.error) return CLOUD_TEXT.info.failed;
    return c.code ? CLOUD_TEXT.info.keep : CLOUD_TEXT.info.soon;
  }
}

/** A pause the player hasn't been told about: the note waits until a game is on screen. */
let untold = false;
function tellPaused(): void {
  if (!untold || document.hidden || screen.value !== 'game') return;
  untold = false;
  if (cloud.error !== 'newer') return;
  notice(CLOUD_TEXT.pausedNotice, 'bad', CLOUD_PAUSED_TOAST_MS, {
    label: 'Choose',
    run: showCloud,
  });
}
if (typeof window !== 'undefined') {
  document.addEventListener('visibilitychange', tellPaused);
  screen.subscribe(tellPaused);
}

/** The one cloud for this page. Every save that lands in a slot nudges it. */
export const cloud = new Cloud(latestCode, () => {
  untold = true;
  tellPaused();
});
onSlotWritten(() => cloud.soon());
