import { describe, expect, it } from 'vitest';
import { DAILY } from '../../src/config/balance';
import { START_CITIES } from '../../src/data/cities';
import {
  dailyLab,
  dailyNumber,
  dailyStreak,
  emptyLog,
  isDayKey,
  recordDaily,
  recordScenario,
  shareText,
  shiftDay,
  tidyLog,
  weekSquares,
  type DailyLog,
} from '../../src/sim/daily';
import { SCENARIO_IDS, type Medal } from '../../src/sim/scenarioTypes';

const D = DAILY.firstDay;
const played = (...days: [string, Medal][]): DailyLog => ({
  ...emptyLog(),
  days: Object.fromEntries(days.map(([k, medal]) => [k, { score: 1e6, medal }])),
});

describe('the day', () => {
  it('counts from the first one, over a year end', () => {
    expect(dailyNumber(D)).toBe(1);
    expect(dailyNumber('2027-01-01')).toBe(9);
    expect(dailyNumber(shiftDay(D, -1))).toBe(0);
  });

  it('knows a real day from a made-up one', () => {
    expect(isDayKey('2028-02-29')).toBe(true);
    for (const bad of ['2026-02-31', '2026-13-01', '26-1-1', '', null, 5])
      expect(isDayKey(bad)).toBe(false);
  });

  it('gives a real lab, the same each time, with all four scenarios every four days', () => {
    for (let block = 0; block < 30; block++) {
      const labs = [0, 1, 2, 3].map((i) => dailyLab(shiftDay(D, block * 4 + i)));
      expect(new Set(labs.map((l) => l.scenario)).size).toBe(SCENARIO_IDS.length);
      for (const l of labs) expect(START_CITIES).toContain(l.cityId);
    }
    expect(dailyLab(D)).toEqual(dailyLab(D));
    expect(dailyLab(D).seed).not.toBe(dailyLab(shiftDay(D, 1)).seed);
  });
});

describe('the log', () => {
  it('counts the first finish and calls the rest practice', () => {
    const log = emptyLog();
    log.run = { day: D, week: 40 };
    expect(recordDaily(log, D, { score: 5, medal: 1, week: 104 })).toBe(true);
    expect(log.run).toBeUndefined();
    expect(recordDaily(log, D, { score: 9, medal: 3, week: 104 })).toBe(false);
    expect(log.days[D]).toEqual({ score: 5, medal: 1 });
  });

  it('keeps the streak through a miss and an unplayed today, and breaks it on a missed day', () => {
    const [a, b, c, d] = [0, 1, 2, 3].map((i) => shiftDay(D, i)) as [
      string,
      string,
      string,
      string,
    ];
    const log = played([a, 2], [b, 0], [c, 3]);
    expect(dailyStreak(log, c)).toBe(3);
    expect(dailyStreak(log, d)).toBe(3);
    expect(dailyStreak(log, shiftDay(d, 1))).toBe(0);
  });

  it('keeps the best medal of a scenario', () => {
    const log = emptyLog();
    recordScenario(log, 'open', 2);
    recordScenario(log, 'open', 1);
    expect(log.medals.open).toBe(2);
  });

  it('makes anything found in storage safe', () => {
    for (const junk of [null, 5, 'x', [], { days: 3, run: 'x', medals: null }])
      expect(tidyLog(junk, D)).toEqual(emptyLog());
    const log = tidyLog(
      {
        days: {
          [D]: { score: 3, medal: 2, extra: '<b>' },
          '2020-01-01': { score: 1, medal: 1 },
          '2099-01-01': { score: 1, medal: 1 },
          [shiftDay(D, 1)]: { score: 'x', medal: 1 },
          [shiftDay(D, 2)]: { score: 1, medal: 9 },
        },
        run: { day: D, week: 12, more: 1 },
        medals: { open: 3, behind: 7, nope: 1 },
      },
      D,
    );
    expect(log).toEqual({
      days: { [D]: { score: 3, medal: 2 } },
      run: { day: D, week: 12 },
      medals: { open: 3 },
    });
  });
});

it('writes a result to share', () => {
  const log = played([D, 1], [shiftDay(D, 1), 3]);
  const day = shiftDay(D, 1);
  expect(weekSquares(log, day)).toBe('⬜⬜⬜⬜⬜🟧🟩');
  expect(shareText(log, day, 'Two years behind', '$31M')).toBe(
    [
      'Frontier Lab daily #2: Two years behind',
      'Gold, $31M ARR after two years',
      '⬜⬜⬜⬜⬜🟧🟩 · 2 days in a row',
      'https://frontierlab.longlight.games/',
    ].join('\n'),
  );
});
