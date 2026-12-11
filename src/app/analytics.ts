// Anonymous play counts (Kelbo, 11 December 2026: see how people really play,
// in every Longlight game; copied from Prairie Engine Works' app/analytics.js).
// Short notes go to PostHog, the studio's analytics service (stored in the
// United States), in its cookieless mode: nothing is stored on the device for
// it, no id is made here, and PostHog throws the IP address away and tells
// visits apart with a code that changes every day. There is no SDK: each batch
// of notes is one small POST this file builds itself, so what leaves the
// device is exactly what is written here. No screen recordings, no autocapture.
//
// What a note may carry: its name, the game version, how long the page has
// been open, the kind of device, and a few plain facts about what just
// happened. clean() lets through numbers, true or false and short plain words
// only. Never a save, a save code, a cloud code, the lab's or founder's name,
// anything typed, or any id.
//
// On only at frontierlab.longlight.games: off on itch.io, off on any other
// address (a local copy, a preview), and off when the player switches Play
// counts off in Settings › Help and about. That choice is frontierlab.analytics
// on this device (src/sim/save/storage.ts), like frontierlab.cloud not a save
// key: never in a save, a save code, a backup file or the cloud copy.
//
// Notes: $pageview and $pageleave, game_ready {load_s} (main.tsx),
// game_started {how, first} (title Continue, startGame, Saves), year_closed
// {year} (loop.ts, a year end). The privacy page
// (https://longlight.games/privacy.html) says all of this in plain words: keep
// the two in step.
import { loadPlayCounts, savePlayCounts } from './saves';

/** PostHog's public project token: it can only send notes, never read them. */
const TOKEN = 'phc_pu8YscfDveLzvjrL9YFFZUVsnMKpKj5unJZwBQKvpbAP';
const URL_SEND = 'https://us.i.posthog.com/i/v0/e/';
export const LIVE_HOST = 'frontierlab.longlight.games';
const ITCH_HOST = /(^|\.)(itch\.zone|itch\.io|hwcdn\.net)$/;
/** Notes go out together this long after the first one is queued. */
const WAIT_MS = 1500;
/** At most this many notes a visit, so a loop can't flood the free plan. */
const MAX_NOTES = 400;

type Props = Record<string, string | number | boolean>;
interface Note {
  event: string;
  properties: Props;
  timestamp: string;
}

const queue: Note[] = [];
const t0 = Date.now();
let sent = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let base: Props | null = null;
/** Switched off this visit (holds even if storage refuses the choice). */
let offThisVisit = false;
let started = false;

/** Only plain facts leave: a finite number, true or false, or a short plain word. */
export function clean(p: unknown): Props {
  const o: Props = {};
  if (!p || typeof p !== 'object') return o;
  for (const [k, v] of Object.entries(p as Record<string, unknown>)) {
    if (!/^[a-z_]{1,24}$/.test(k)) continue;
    if (typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v))) o[k] = v;
    else if (typeof v === 'string' && /^[\w .:+-]{1,40}$/.test(v)) o[k] = v;
  }
  return o;
}

/** A note's name: lower-case words joined by _, or one of PostHog's own $names. */
export function goodName(name: string): boolean {
  return /^\$?[a-z_]{1,32}$/.test(name);
}

/** Whether notes may be sent from `hostname` with the player's switch at `on`. */
export function countsAllowed(hostname: string, on: boolean): boolean {
  return hostname === LIVE_HOST && !ITCH_HOST.test(hostname) && on;
}

/** Whether Play counts is switched on (the Settings switch; default On). */
export function playCountsOn(): boolean {
  return !offThisVisit && loadPlayCounts();
}

/** Whether notes are being sent right now. */
export function countsActive(): boolean {
  return typeof location !== 'undefined' && countsAllowed(location.hostname, playCountsOn());
}

/** Whether to show the Settings switch: hidden on itch.io, where nothing is ever sent. */
export function showPlayCountsSwitch(): boolean {
  return typeof location === 'undefined' || !ITCH_HOST.test(location.hostname);
}

/** The Settings switch: On forgets the choice; Off remembers it and drops waiting notes. */
export function setPlayCounts(on: boolean): void {
  offThisVisit = !on;
  if (!on) {
    queue.length = 0;
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  }
  savePlayCounts(on);
}

/** An address with everything after the path cut off, so nothing in a query or a # rides along. */
export function stripUrl(u: string): string {
  try {
    const x = new URL(u);
    return x.origin + x.pathname;
  } catch {
    return '';
  }
}

/** The facts every note shares, worked out once: where the game is, the device, how it was reached. */
function baseFacts(): Props {
  if (base) return base;
  const ua = navigator.userAgent || '';
  const ref = stripUrl(document.referrer);
  let tz = '';
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  } catch {
    // No time zone: leave it blank.
  }
  let pwa = false;
  try {
    pwa =
      window.matchMedia('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
  } catch {
    // Old browser: not the home-screen app.
  }
  base = {
    // Cookieless: PostHog makes the daily code itself; no person profile.
    distinct_id: '$posthog_cookieless',
    $cookieless_mode: true,
    $process_person_profile: false,
    $lib: 'longlight-lite',
    token: TOKEN,
    $host: location.host,
    $pathname: location.pathname,
    $current_url: location.origin + location.pathname,
    // PostHog needs the browser's own description to make the daily code, then drops it.
    $raw_user_agent: ua,
    $timezone: tz,
    $browser_language: navigator.language || '',
    $device_type: /iPad|Tablet/i.test(ua)
      ? 'Tablet'
      : /Mobi|iPhone|iPod|Android/i.test(ua)
        ? 'Mobile'
        : 'Desktop',
    $os: /iPhone|iPad|iPod/.test(ua)
      ? 'iOS'
      : /Android/.test(ua)
        ? 'Android'
        : /Windows/.test(ua)
          ? 'Windows'
          : /CrOS/.test(ua)
            ? 'Chrome OS'
            : /Mac OS X/.test(ua)
              ? 'Mac OS X'
              : /Linux/.test(ua)
                ? 'Linux'
                : '',
    $browser: /Edg\//.test(ua)
      ? 'Microsoft Edge'
      : /Firefox\/|FxiOS/.test(ua)
        ? 'Firefox'
        : /Chrome\/|CriOS/.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : '',
    $screen_width: screen.width,
    $screen_height: screen.height,
    $viewport_width: window.innerWidth,
    $viewport_height: window.innerHeight,
    $referrer: ref || '$direct',
    $referring_domain: ref ? new URL(ref).hostname : '$direct',
    site: LIVE_HOST,
    version: __APP_VERSION__,
    pwa,
  };
  return base;
}

/** Sends what is waiting: a beacon when the page is going away, else one fetch. */
function flush(beacon = false): void {
  if (timer !== undefined) clearTimeout(timer);
  timer = undefined;
  if (!queue.length) return;
  const body = JSON.stringify({
    api_key: TOKEN,
    batch: queue.splice(0),
    sent_at: new Date().toISOString(),
  });
  try {
    if (beacon && typeof navigator.sendBeacon === 'function') {
      // A beacon outlives the page.
      navigator.sendBeacon(URL_SEND, new Blob([body], { type: 'text/plain' }));
      return;
    }
    void fetch(URL_SEND, {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'text/plain' },
      keepalive: true,
      credentials: 'omit',
    }).catch(() => undefined);
  } catch {
    // Offline or blocked: the notes are dropped, never kept.
  }
}

/** Queues a note; it goes out a moment later with any others. */
export function track(name: string, props?: Record<string, unknown>): void {
  try {
    if (!countsActive() || sent >= MAX_NOTES || !goodName(name)) return;
    sent++;
    const properties: Props = { ...clean(props), ...baseFacts() };
    properties.played_s = Math.round((Date.now() - t0) / 1000);
    queue.push({ event: name, properties, timestamp: new Date().toISOString() });
    if (timer === undefined) timer = setTimeout(() => flush(), WAIT_MS);
  } catch {
    // A note never gets in the game's way.
  }
}

/** Starts counting: sends what waits whenever the page is put away, and the page view. */
export function startAnalytics(): void {
  if (started || typeof window === 'undefined') return;
  started = true;
  // A phone often never says goodbye: send what is waiting whenever the game is put away.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush(true);
  });
  window.addEventListener('pagehide', () => {
    track('$pageleave');
    flush(true);
  });
  track('$pageview');
}
