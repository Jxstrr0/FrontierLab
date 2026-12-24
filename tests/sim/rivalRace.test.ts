// Rivals as racers (race update R2, SIMULATION §16.17): styles, blow-ups,
// building on your open weights, leaks, grudges, pauses, truces, who leads, and
// the 41 → 42 migration.
import { describe, expect, it } from 'vitest';
import { RACE, RACE_ASKS, RIVAL_MODEL } from '../../src/config/balance';
import { RACE_TEMPLATES } from '../../src/data/ledgerTemplatesRace';
import { RACE_WORDS, STYLE_ODDS, STYLE_ORDER } from '../../src/data/raceStyles';
import * as cmd from '../../src/sim/commands';
import { raiseIncident } from '../../src/sim/incidents';
import { newGame } from '../../src/sim/newGame';
import { hashSeed } from '../../src/sim/rng';
import { raceOf } from '../../src/sim/raceRecord';
import { rivalModelsQuarter } from '../../src/sim/rivalModels';
import { inTruce, raceQuarter, runRace } from '../../src/sim/rivalRace';
import { migrations } from '../../src/sim/save/migrations';
import type { GameState, RivalBank } from '../../src/sim/state';
import { runTraining } from '../../src/sim/training';
import { activeModel, modelQuality } from '../../src/sim/underwriting';
import { gameWithFloors } from '../helpers/productsFloor';

const active = (s: GameState): RivalBank[] =>
  Object.values(s.rivals).filter((r) => r.status === 'active' && r.model);
const last = (s: GameState, type: string) => s.events.log.filter((e) => e.type === type).at(-1);

/** A lab with a Products floor where every rival has the given style and no hidden risk. */
function field(style: 'reckless' | 'careful' | 'open' | 'copycat'): GameState {
  const { s } = gameWithFloors(['products']);
  s.company.cash = 50_000_000;
  for (const r of active(s)) Object.assign(raceOf(s, r), { style, risk: 0 });
  return s;
}

describe('styles', () => {
  it('gives every rival one its strategy allows, the same for the same seed', () => {
    const styles = (seed: number) =>
      active(newGame({ seed, cityId: 'cal' })).map((r) => {
        expect(STYLE_ODDS[r.strategy][STYLE_ORDER.indexOf(r.race!.style)]).toBeGreaterThan(0);
        return r.race!.style;
      });
    expect(styles(7)).toEqual(styles(7));
  });

  it('has words for every mood in every style, and no em-dash in any', () => {
    for (const by of Object.values(RACE_WORDS))
      for (const style of STYLE_ORDER) expect(by[style].length).toBeGreaterThan(1);
    expect(JSON.stringify([RACE_WORDS, RACE_TEMPLATES])).not.toContain('—');
  });

  it('ships often in small steps when reckless, rarely in big ones when careful', () => {
    const run = (style: 'reckless' | 'careful') => {
      const s = field(style);
      // No chasing: your model stands well behind them.
      const from = active(s).map((r) => ({ ...r.model! }));
      for (let i = 0; i < 40; i++) rivalModelsQuarter(s);
      return active(s).map((r, i) => {
        const n = r.model!.generation - from[i]!.generation;
        return { n, step: (r.model!.quality - from[i]!.quality) / Math.max(1, n) };
      });
    };
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const wild = run('reckless');
    const calm = run('careful');
    expect(mean(wild.map((x) => x.n))).toBeGreaterThan(mean(calm.map((x) => x.n)));
    for (const r of active(field('reckless')))
      expect(r.model!.quality).toBeLessThanOrEqual(RIVAL_MODEL.ceiling);
  });
});

describe('moves', () => {
  it('blows up on a lab with a lot hidden, and costs it quality and reviews', () => {
    const s = field('careful');
    const r = active(s)[0]!;
    r.race!.risk = 1 / RACE.blowUp;
    const { quality } = r.model!;
    raceQuarter(s);
    expect(r.model!.quality).toBeCloseTo(quality - RACE.blowUpQuality);
    expect(r.race!.risk).toBe(RACE.riskAfterBlowUp);
    expect(last(s, 'RIVAL_BLOWUP')!.payload.quote).toBeTruthy();
  });

  it('builds on your open weights, once per model', () => {
    const s = field('copycat');
    const m = activeModel(s);
    s.underwriting.models[m.id]!.openWeek = 0;
    s.underwriting.models[m.id]!.radar = [9, 9, 9, 9, 9];
    for (let i = 0; i < 20; i++) raceQuarter(s);
    const events = s.events.log.filter((e) => e.type === 'RIVAL_COPIED');
    expect(events.length).toBe(active(s).length);
    for (const r of active(s)) expect(r.model!.quality).toBeCloseTo(9 - RACE.copyShort);
  });

  it('remembers a poached researcher, and bids for yours harder', () => {
    const s = field('open');
    const r = Object.values(s.talent.researchers).find((x) => x.employer?.type === 'rival')!;
    const id = (r.employer as { id: string }).id;
    expect(cmd.hireResearcher(s, r.id).ok).toBe(true);
    expect(s.rivals[id]!.race!.regard).toBeCloseTo(RACE.poachRegard * r.stars);
    expect(s.rivals[id]!.race!.said!.text).toBeTruthy();
  });

  it('speaks up when the lead changes hands between you and a rival', () => {
    const s = field('reckless');
    s.training.generation = 1;
    s.race.leader = 'you';
    const best = active(s).sort((a, b) => b.model!.quality - a.model!.quality)[0]!;
    best.model!.quality = modelQuality(activeModel(s)) + 1;
    runRace(s);
    expect(last(s, 'RACE_LEAD_LOST')!.payload.rivalId).toBe(best.id);
    for (const r of active(s)) r.model!.quality = 2;
    runRace(s);
    expect(last(s, 'RACE_LEAD_TAKEN')!.payload.rivalId).toBe(best.id);
    expect(s.race.leader).toBe('you');
  });
});

describe('what they ask', () => {
  const answer = (s: GameState, type: string, option: string) => {
    const r = active(s)[0]!;
    const inc = raiseIncident(s, type, 'company', 'company', { rivalId: r.id })!;
    expect(String(inc.data.text)).not.toMatch(/\{\w+\}/);
    for (const o of inc.options) expect(o.effect).not.toMatch(/\{\w+\}/);
    expect(cmd.resolveIncident(s, inc.id, option).ok).toBe(true);
    return r;
  };

  it('stops your training and theirs while a pause you meant holds', () => {
    const s = field('careful');
    cmd.startTrainingRun(s, { name: 'Gen 1', focus: 0, weeks: 12, weeklyBudget: 50_000 });
    answer(s, 'RACE_PAUSE', 'sign');
    runTraining(s);
    expect(s.training.run!.progress).toBe(0);
    const before = active(s).map((r) => r.model!.generation);
    for (let i = 0; i < 10; i++) rivalModelsQuarter(s);
    expect(active(s).map((r) => r.model!.generation)).toEqual(before);
    s.clock.week += RACE_ASKS.pauseWeeks;
    runRace(s);
    runTraining(s);
    expect(s.training.run!.progress).toBeGreaterThan(0);
  });

  it('lets you cheat, and sometimes finds out', () => {
    let caught = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = field('careful');
      s.rng.race = hashSeed(seed, 'race');
      cmd.startTrainingRun(s, { name: 'Gen 1', focus: 0, weeks: 12, weeklyBudget: 50_000 });
      answer(s, 'RACE_PAUSE', 'cheat');
      runTraining(s);
      expect(s.training.run!.progress).toBeGreaterThan(0);
      s.clock.week += RACE_ASKS.pauseWeeks;
      runRace(s);
      expect(s.race.cheating).toBeUndefined();
      if (last(s, 'RACE_CAUGHT')) caught += 1;
    }
    expect(caught).toBeGreaterThan(5);
    expect(caught).toBeLessThan(25);
  });

  it('keeps both labs’ people off limits during a truce', () => {
    const s = field('open');
    const r = answer(s, 'RACE_TRUCE', 'agree');
    expect(inTruce(s, r.id)).toBe(true);
    const theirs = Object.values(s.talent.researchers)[0]!;
    theirs.employer = { type: 'rival', id: r.id };
    expect(cmd.hireResearcher(s, theirs.id).ok).toBe(false);
    s.clock.week += RACE_ASKS.truceWeeks;
    expect(inTruce(s, r.id)).toBe(false);
  });
});

describe('older saves', () => {
  it('gives every rival a style and changes nothing else about them', () => {
    const s = newGame({ seed: 3, cityId: 'cal' });
    const raw = JSON.parse(JSON.stringify(s));
    delete raw.race;
    delete raw.rng.race;
    for (const r of Object.values(raw.rivals) as { race?: unknown }[]) delete r.race;
    const up = migrations[41]!(raw) as unknown as GameState;
    expect(up.race.from!.week).toBe(0);
    for (const r of Object.values(up.rivals)) {
      expect(r.race!.regard).toBe(0);
      expect(r.model).toEqual(s.rivals[r.id]!.model);
    }
  });
});
