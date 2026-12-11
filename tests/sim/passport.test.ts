// The Longlight Passport stamp (src/sim/save/passport.ts): a stamp the kit's
// rules accept, numbers from the game, and nothing personal: never the lab's or
// founder's name, the seed or the save. Also the bridge page, which must keep
// the kit's script byte for byte (its policy allows the script by fingerprint).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newGame } from '../../src/sim/newGame';
import {
  keepPassportStamp,
  PASSPORT_KEY,
  passportStampFor,
  storedPassportStamp,
} from '../../src/sim/save/passport';
import { serialize } from '../../src/sim/save/serialize';
import { runScript } from '../helpers/scenario';

const DAY = '2026-12-11';
const byId = (s: { stats: { id: string; value: number | string }[] }) =>
  Object.fromEntries(s.stats.map((x) => [x.id, x.value]));

describe('Passport stamp', () => {
  it('a new game makes a valid stamp', () => {
    const s = passportStampFor(newGame({ seed: 42, cityId: 'cal' }), '0.1.70.0', DAY)!;
    expect(s).not.toBeNull();
    expect(s).toMatchObject({ v: 1, game: 'frontierlab', ver: '0.1.70.0', updated: DAY });
    expect(s.headline).toBe('Year 1 of the lab, privately held');
    expect(s.stats.map((x) => x.id)).toEqual([
      'company_value',
      'arr',
      'customers',
      'offices',
      'models',
      'milestones',
    ]);
    for (const stat of s.stats) {
      expect(typeof stat.value).toBe('number');
      expect(Number.isInteger(stat.value)).toBe(true);
    }
    expect(new TextEncoder().encode(JSON.stringify(s)).length).toBeLessThanOrEqual(2048);
  });

  it('uses the version the build gives by default', () => {
    const s = passportStampFor(newGame({ seed: 42, cityId: 'cal' }), undefined, DAY)!;
    const pkg = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    expect(s.ver).toBe((pkg as { gameVersion: string }).gameVersion);
  });

  it('reads its numbers from the game', { timeout: 60_000 }, () => {
    const state = runScript(60);
    const s = passportStampFor(state, '0.1.70.0', DAY)!;
    const v = byId(s);
    expect(s.headline).toBe('Year 2 of the lab, privately held');
    expect(v.offices).toBe(1);
    expect(v.customers).toBeGreaterThan(0);
    expect(v.arr).toBeGreaterThan(0);
    expect(v.company_value).toBeGreaterThan(0);
    expect(v.milestones).toBe(Object.keys(state.milestones).length);
    expect(s.stats.find((x) => x.id === 'company_value')?.unit).toBe(state.settings.currency);
  });

  it('carries nothing personal: no names, no seed, no save', () => {
    const state = newGame({
      seed: 987654321,
      cityId: 'cal',
      bankName: 'Zyxquor Labs',
      monogram: 'ZQ',
      founderName: 'Wendeline Okabe',
    });
    const json = JSON.stringify(passportStampFor(state, '0.1.70.0', DAY));
    for (const secret of ['Zyxquor', 'ZQ', 'Wendeline', 'Okabe', '987654321']) {
      expect(json).not.toContain(secret);
    }
    expect(Object.keys(JSON.parse(json)).sort()).toEqual(
      ['game', 'headline', 'stats', 'updated', 'v', 'ver'].sort(),
    );
    // And the stamp is never part of the save.
    expect(serialize(state)).not.toContain('passport');
  });
});

describe('keeping the stamp on this device', () => {
  let items: Map<string, string>;
  beforeEach(() => {
    items = new Map();
    const ls = {
      getItem: (k: string) => items.get(k) ?? null,
      setItem: (k: string, v: string) => void items.set(k, v),
      removeItem: (k: string) => void items.delete(k),
    };
    vi.stubGlobal('localStorage', ls);
    vi.stubGlobal('window', { localStorage: ls });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps it under frontierlab.passport and reads it back', () => {
    const kept = keepPassportStamp(newGame({ seed: 42, cityId: 'cal' }))!;
    expect(PASSPORT_KEY).toBe('frontierlab.passport');
    expect(JSON.parse(items.get(PASSPORT_KEY)!)).toEqual(kept);
    expect(storedPassportStamp()).toEqual(kept);
  });

  it('never sends a damaged or foreign key', () => {
    items.set(PASSPORT_KEY, '{not json');
    expect(storedPassportStamp()).toBeNull();
    items.set(PASSPORT_KEY, JSON.stringify({ v: 1, game: 'pew', ver: '1.0', stats: [] }));
    expect(storedPassportStamp()).toBeNull();
    expect(keepPassportStamp({} as never)).toBeNull();
  });
});

describe('Passport bridge page', () => {
  const page = readFileSync(new URL('../../public/passport-stamp.html', import.meta.url), 'utf8');

  it('reads this game’s stamp key', () => {
    expect(page).toContain('<meta name="llp-stamp-key" content="frontierlab.passport">');
  });

  it('keeps the kit script its policy allows', () => {
    const script = /<script>([\s\S]*?)<\/script>/.exec(page)![1]!;
    const hash = createHash('sha256').update(script).digest('base64');
    expect(page).toContain(`script-src 'sha256-${hash}'`);
  });
});
