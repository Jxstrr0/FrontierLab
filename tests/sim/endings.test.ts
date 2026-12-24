// The endings (race update R5, SIMULATION §16.21): which one a career has come
// to, The Long Pause, the page showing once, the words, the engravings, the
// shelf kept on the device and the Passport's flag.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { endingText } from '../../src/app/endings/endingText';
import { THRESHOLD, WORLD_RISK } from '../../src/config/balance';
import { ENDING_ART } from '../../src/data/endingArt';
import { ENDING_ORDER, ENDINGS } from '../../src/data/endings';
import { THRESHOLD_ID } from '../../src/data/frontierProjects';
import * as cmd from '../../src/sim/commands';
import { careerSummary, endingDue, endingOf } from '../../src/sim/endings';
import { newGame } from '../../src/sim/newGame';
import { keepEnding, storedEndings } from '../../src/sim/save/endingsStore';
import { passportStampFor } from '../../src/sim/save/passport';
import { exportCode, importCode } from '../../src/sim/save/serialize';
import type { GameState, RaceResult } from '../../src/sim/state';
import { runThreshold } from '../../src/sim/threshold';

const over = (r: Partial<RaceResult>): GameState => {
  const s = newGame({ seed: 1, cityId: 'cal' });
  s.race.over = { by: 'you', week: 600, world: 0.3, safe: true, ...r };
  return s;
};
const rivalId = Object.keys(newGame({ seed: 1, cityId: 'cal' }).rivals)[0]!;

/** A career at each ending. */
const AT: Record<(typeof ENDING_ORDER)[number], () => GameState> = {
  dawn: () => over({}),
  cost: () => over({ safe: false }),
  shared: () => over({ partner: rivalId }),
  second: () => over({ by: rivalId }),
  pause: () => over({ by: 'nobody', safe: false }),
  absorbed: () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    s.flags.gameOver = 'absorbed';
    return s;
  },
};

beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    },
  });
});

describe('endings', () => {
  it('has none while the race is on, or after a bankruptcy', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    expect(endingOf(s)).toBeUndefined();
    s.flags.gameOver = 'insolvency';
    expect(endingOf(s)).toBeUndefined();
    expect(endingDue(s)).toBe(false);
  });

  it.each(ENDING_ORDER)('reaches %s, with every name filled in, once', (id) => {
    const s = AT[id]();
    expect(endingOf(s)).toBe(id);
    const t = endingText(s, id);
    expect([t.headline, t.standfirst, ...t.story].join()).not.toMatch(/\{\w+\}|undefined/);
    expect([...t.story, t.line, t.hint].join()).not.toContain('—');
    expect(ENDING_ART[id].length).toBeGreaterThan(5);
    for (const a of ENDING_ART[id]) expect(a.d).not.toMatch(/NaN|undefined/);
    expect(endingDue(s)).toBe(true);
    cmd.noteEnding(s);
    expect(endingDue(s)).toBe(false);
    expect(endingDue(importCode(exportCode(s)))).toBe(false);
    for (const v of Object.values(careerSummary(s))) expect(Number.isFinite(v)).toBe(true);
  });
});

describe('The Long Pause', () => {
  it('comes after weeks at the top of the gauge, and ends every final run', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    s.projects.active = {
      id: THRESHOLD_ID,
      startWeek: 0,
      cost: 1,
      weeks: 60,
      weeksDone: 5,
      spent: 0,
    };
    s.race.final = { mode: 'rush', risk: 0.5, asked: 0 };
    const r = Object.values(s.rivals)[0]!;
    r.race!.final = { startWeek: 0, weeks: 80, done: 1 };
    for (let i = 0; i < WORLD_RISK.stopWeeks; i++) {
      expect(s.race.over).toBeUndefined();
      s.race.worldRisk = 1;
      runThreshold(s);
    }
    expect(endingOf(s)).toBe('pause');
    expect(s.projects.active).toBeUndefined();
    expect(r.race!.final).toBeUndefined();
  });

  it('doesn’t come for a scare that passes', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    for (let i = 0; i < THRESHOLD.minWeeksLeft * 10; i++) {
      s.race.worldRisk = i % WORLD_RISK.stopWeeks === 0 ? 0.5 : 1;
      runThreshold(s);
    }
    expect(s.race.over).toBeUndefined();
  });
});

describe('the shelf', () => {
  it('keeps each ending once, in order, and shrugs off a damaged key', () => {
    expect(storedEndings()).toEqual([]);
    expect(keepEnding('cost')).toBe(true);
    expect(keepEnding('dawn')).toBe(true);
    expect(keepEnding('cost')).toBe(false);
    expect(storedEndings()).toEqual(['cost', 'dawn']);
    window.localStorage.setItem('frontierlab.endings', '["dawn","nope",3,"__proto__","dawn"]');
    expect(storedEndings()).toEqual(['dawn']);
    window.localStorage.setItem('frontierlab.endings', '{');
    expect(storedEndings()).toEqual([]);
  });
});

describe('the Passport', () => {
  it('marks a career complete on any ending, and not on a bankruptcy', () => {
    const flags = (s: GameState) => passportStampFor(s, '0.6.0.0')?.flags ?? [];
    for (const id of ENDING_ORDER) expect(flags(AT[id]()), id).toContain('career_complete');
    const broke = newGame({ seed: 1, cityId: 'cal' });
    broke.flags.gameOver = 'insolvency';
    expect(flags(broke)).toEqual([]);
    // Once found, the next career keeps the mark.
    keepEnding('second');
    expect(flags(newGame({ seed: 2, cityId: 'cal' }))).toContain('career_complete');
  });
});

it('gives every ending a name, a hint and a page of its own', () => {
  expect(new Set(ENDING_ORDER).size).toBe(Object.keys(ENDINGS).length);
});
