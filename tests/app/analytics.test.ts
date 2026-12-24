// Anonymous play counts (src/app/analytics.ts): what a note may carry, where
// notes are sent from, the Settings switch's one storage key (never part of a
// save), and the shape of the POST that goes to PostHog.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clean, countsAllowed, goodName, LIVE_HOST, stripUrl } from '../../src/app/analytics';
import { resetSlotStore } from '../../src/sim/save/slotData';
import { exportCode } from '../../src/sim/save/serialize';
import { PLAY_COUNTS_KEY, readSlotRaw } from '../../src/sim/save/storage';
import { saveToSlot } from '../../src/sim/save/saveSlot';
import { runScript } from '../helpers/scenario';

describe('clean', () => {
  it('lets through finite numbers, true or false and short plain words', () => {
    expect(clean({ year: 3, load_s: 1.4, first: true, how: 'new', ver: '0.1.69.0' })).toEqual({
      year: 3,
      load_s: 1.4,
      first: true,
      how: 'new',
      ver: '0.1.69.0',
    });
  });

  it('drops odd keys, odd values and anything typed', () => {
    expect(
      clean({
        Name: 'x',
        'lab-name': 'x',
        a_very_long_key_name_past_24: 1,
        nan: NaN,
        inf: Infinity,
        list: [1],
        obj: { a: 1 },
        nul: null,
        html: '<b>Acme</b>',
        email: 'me@example.com',
        long: 'x'.repeat(41),
        empty: '',
        code: 'FL39:abc/def=',
      }),
    ).toEqual({});
    expect(clean(null)).toEqual({});
    expect(clean('text')).toEqual({});
  });

  it('checks note names', () => {
    for (const ok of ['$pageview', '$pageleave', 'game_ready', 'year_closed']) {
      expect(goodName(ok)).toBe(true);
    }
    for (const bad of ['', 'Game', 'game-ready', '$$x', 'x'.repeat(33), 'a1']) {
      expect(goodName(bad)).toBe(false);
    }
  });

  it('cuts the query and the # off an address', () => {
    expect(stripUrl('https://example.com/a/b?ref=me#top')).toBe('https://example.com/a/b');
    expect(stripUrl('')).toBe('');
  });
});

describe('where notes are sent from', () => {
  it('only the live address, only when switched on', () => {
    expect(LIVE_HOST).toBe('frontierlab.longlight.games');
    expect(countsAllowed(LIVE_HOST, true)).toBe(true);
    expect(countsAllowed(LIVE_HOST, false)).toBe(false);
    for (const host of [
      'localhost',
      '127.0.0.1',
      'jxstrr0.github.io',
      'html-classic.itch.zone',
      'kelbo.itch.io',
      'v6p9d9t4.ssl.hwcdn.net',
      'preview.frontierlab.longlight.games',
      'frontierlab.longlight.games.example.com',
    ]) {
      expect(countsAllowed(host, true)).toBe(false);
    }
  });
});

describe('the Play counts switch and the POST', () => {
  let items: Map<string, string>;
  let posts: { url: string; init: RequestInit }[];

  beforeEach(() => {
    vi.resetModules();
    vi.useFakeTimers();
    items = new Map();
    posts = [];
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => items.get(k) ?? null,
        setItem: (k: string, v: string) => void items.set(k, v),
        removeItem: (k: string) => void items.delete(k),
      },
      matchMedia: () => ({ matches: false }),
      innerWidth: 390,
      innerHeight: 844,
      addEventListener: () => {},
    });
    vi.stubGlobal('location', {
      hostname: LIVE_HOST,
      host: LIVE_HOST,
      origin: `https://${LIVE_HOST}`,
      pathname: '/',
    });
    vi.stubGlobal('document', {
      referrer: 'https://longlight.games/games.html?from=card#x',
      addEventListener: () => {},
    });
    vi.stubGlobal('screen', { width: 390, height: 844 });
    vi.stubGlobal('fetch', (url: string, init: RequestInit) => {
      posts.push({ url, init });
      return Promise.resolve(new Response(''));
    });
    resetSlotStore();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('stores "off" only while off, and nothing while on', async () => {
    const a = await import('../../src/app/analytics');
    expect(PLAY_COUNTS_KEY).toBe('frontierlab.analytics');
    expect(a.playCountsOn()).toBe(true);
    a.setPlayCounts(false);
    expect(items.get(PLAY_COUNTS_KEY)).toBe('off');
    expect(a.playCountsOn()).toBe(false);
    a.setPlayCounts(true);
    expect(items.has(PLAY_COUNTS_KEY)).toBe(false);
    expect(a.playCountsOn()).toBe(true);
  });

  it('is never part of a save or a save code', async () => {
    vi.useRealTimers();
    const a = await import('../../src/app/analytics');
    a.setPlayCounts(false);
    const s = runScript(4);
    await saveToSlot('1', s);
    const raw = await readSlotRaw('1');
    expect(raw).not.toBeNull();
    expect(raw).not.toContain(PLAY_COUNTS_KEY);
    expect(exportCode(s)).not.toContain(PLAY_COUNTS_KEY);
    expect(Object.keys(s)).not.toContain('analytics');
    // The switch is still the only thing it wrote.
    expect(items.get(PLAY_COUNTS_KEY)).toBe('off');
  });

  it('sends one cookieless batch a moment later, with clean facts only', async () => {
    const a = await import('../../src/app/analytics');
    a.track('game_ready', { load_s: 1.2, name: '<script>' });
    a.track('Bad-Name');
    expect(posts).toHaveLength(0);
    vi.advanceTimersByTime(1500);
    expect(posts).toHaveLength(1);
    const { url, init } = posts[0]!;
    expect(url).toBe('https://us.i.posthog.com/i/v0/e/');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('omit');
    expect(init.keepalive).toBe(true);
    expect(init.headers).toEqual({ 'Content-Type': 'text/plain' });
    const body = JSON.parse(String(init.body));
    expect(body.api_key).toBe('phc_pu8YscfDveLzvjrL9YFFZUVsnMKpKj5unJZwBQKvpbAP');
    expect(typeof body.sent_at).toBe('string');
    expect(body.batch).toHaveLength(1);
    const note = body.batch[0];
    expect(note.event).toBe('game_ready');
    const p = note.properties;
    expect(p.load_s).toBe(1.2);
    expect(p.name).toBeUndefined();
    expect(p.distinct_id).toBe('$posthog_cookieless');
    expect(p.$cookieless_mode).toBe(true);
    expect(p.$process_person_profile).toBe(false);
    expect(p.$lib).toBe('longlight-lite');
    expect(p.site).toBe(LIVE_HOST);
    expect(p.$referrer).toBe('https://longlight.games/games.html');
    expect(p.$referring_domain).toBe('longlight.games');
    expect(typeof p.played_s).toBe('number');
    expect(typeof p.version).toBe('string');
  });

  it('sends nothing off the live address, or once switched off', async () => {
    const a = await import('../../src/app/analytics');
    a.track('game_ready', { load_s: 1 });
    a.setPlayCounts(false);
    a.track('year_closed', { year: 1 });
    vi.advanceTimersByTime(5000);
    expect(posts).toHaveLength(0);

    a.setPlayCounts(true);
    vi.stubGlobal('location', {
      hostname: 'localhost',
      host: 'localhost:5173',
      origin: 'http://localhost:5173',
      pathname: '/',
    });
    a.track('game_ready', { load_s: 1 });
    vi.advanceTimersByTime(5000);
    expect(posts).toHaveLength(0);
  });
});
