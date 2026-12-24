// Training runs with choices (race update R1, SIMULATION §16.12): the plans, the
// events and their limits, delegation, the loss curve, hidden risk and its
// tests, and a run carried over from an older save.
import { describe, expect, it } from 'vitest';
import { MODEL_EVAL, TRAINING_RISK, TRAINING_SLOTS } from '../../src/config/balance';
import { optionEffect, trainingCase, trainingEventOf } from '../../src/data/incidentsTraining';
import { TRAINING_BET_ORDER } from '../../src/data/trainingBets';
import { TRAINING_EVENTS } from '../../src/data/trainingEvents';
import * as cmd from '../../src/sim/commands';
import { raiseIncident } from '../../src/sim/incidents';
import { modelRiskMult, modelToJudge, riskBand, runModelEvals } from '../../src/sim/modelEval';
import { hashSeed } from '../../src/sim/rng';
import { exportCode, importCode } from '../../src/sim/save/serialize';
import type { GameState } from '../../src/sim/state';
import { openTrainingCase, runTraining, trainingOdds } from '../../src/sim/training';
import { betOdds, starsAt } from '../../src/sim/trainingRun';
import { gameWithFloors } from '../helpers/productsFloor';

const base = { name: 'Gen 1', focus: 0, weeks: 12, weeklyBudget: 50_000 };
const events = Object.values(TRAINING_EVENTS);

function lab(seed?: number): GameState {
  const { s } = gameWithFloors(['products']);
  s.company.cash = 50_000_000;
  if (seed !== undefined) s.rng.trainingEvents = hashSeed(seed, 'trainingEvents');
  return s;
}

/** Runs to the end, answering every question with `pick`; returns the event ids seen. */
function play(s: GameState, pick: (ids: string[]) => string = (ids) => ids[0]!): string[] {
  const seen: string[] = [];
  for (let i = 0; i < 200 && s.training.run; i++) {
    runTraining(s);
    const open = openTrainingCase(s);
    if (!open) continue;
    seen.push(open.type);
    expect(cmd.resolveIncident(s, open.id, pick(open.options.map((o) => o.id))).ok).toBe(true);
  }
  return seen;
}

describe('the events', () => {
  it('has at least 24, each with two or three choices, one of each lean at most', () => {
    expect(events.length).toBeGreaterThanOrEqual(24);
    for (const e of events) {
      expect(e.options.length, e.id).toBeGreaterThanOrEqual(2);
      expect(e.options.length, e.id).toBeLessThanOrEqual(3);
      expect(new Set(e.options.map((o) => o.lean)).size, e.id).toBe(e.options.length);
      expect(e.options.map((o) => o.id)).toContain(e.fallback);
      for (const o of e.options) {
        expect(o.after ?? o.gamble, `${e.id}.${o.id}`).toBeTruthy();
        expect(optionEffect(o)).not.toMatch(/undefined|NaN/);
        if (o.then) expect(TRAINING_EVENTS[o.then]?.linked).toBe(true);
      }
    }
  });

  it('never offers a choice that beats the others on everything', () => {
    const worth =
      (id: string, k: 'score' | 'risk' | 'weeks' | 'cost') => (e: (typeof events)[0]) => {
        const o = e.options.find((x) => x.id === id)!;
        const p = o.gamble?.p ?? 0;
        const of = (fx?: {
          score?: number;
          risk?: number;
          weeks?: number;
          axis?: number[];
          lift?: number;
        }) =>
          k === 'score'
            ? (fx?.score ?? 0) +
              (fx?.lift ?? 0) * 0.5 +
              (fx?.axis ?? []).reduce((a, b) => a + b, 0) * 0.3
            : k === 'cost'
              ? 0
              : -(fx?.[k] ?? 0);
        if (k === 'cost') return -(o.cost ?? 0);
        return of(o.effect) + p * of(o.gamble?.win) + (1 - p) * of(o.gamble?.lose);
      };
    for (const e of events)
      for (const a of e.options)
        for (const b of e.options) {
          if (a === b) continue;
          const better = (['score', 'risk', 'weeks', 'cost'] as const).every(
            (k) => worth(a.id, k)(e) > worth(b.id, k)(e) + 1e-9,
          );
          expect(better, `${e.id}: ${a.id} beats ${b.id} outright`).toBe(false);
        }
  });

  it('asks at most twice in a run of 12 weeks or less and four times in a longer one', () => {
    for (const weeks of [4, 8, 12, 24, 48])
      for (let seed = 1; seed <= 12; seed++) {
        const s = lab(seed);
        expect(cmd.startTrainingRun(s, { ...base, weeks }).ok).toBe(true);
        const n = play(s, (ids) => ids[seed % ids.length]!).length;
        expect(n).toBeGreaterThan(0);
        expect(n).toBeLessThanOrEqual(
          weeks <= TRAINING_SLOTS.shortTerm ? TRAINING_SLOTS.maxShort : TRAINING_SLOTS.maxLong,
        );
        expect(s.training.run).toBeUndefined();
      }
  });

  it('settles with the fallback when nobody answers, and never blocks the run', () => {
    const s = lab(3);
    cmd.startTrainingRun(s, { ...base, weeks: 4 });
    for (let i = 0; i < 40 && s.training.run; i++) runTraining(s);
    expect(s.training.run).toBeUndefined();
    expect(openTrainingCase(s)).toBeUndefined();
    const beats = Object.values(s.underwriting.models).find((m) => m.eval)!.eval!.beats!;
    for (const b of beats) expect(b.option).toBe(TRAINING_EVENTS[b.event]!.fallback);
  });

  it('goes to a CPO trusted with training, who leans the way the style dial says', () => {
    const s = lab();
    cmd.startTrainingRun(s, base);
    s.executives.seats.cpo = {
      delegations: { training: true },
      expertise: 50,
    } as unknown as NonNullable<GameState['executives']['seats']['cpo']>;
    s.executives.trainingStyle = 'quality';
    const before = s.training.run!.weeks;
    raiseIncident(s, trainingCase('POWER_CUT'), 'company', 'company', {
      runId: s.training.run!.id,
    });
    expect(openTrainingCase(s)).toBeUndefined();
    expect(s.training.run!.weeks).toBe(before + 1); // careful: the old save
  });

  it('drops an open question when the run is cancelled', () => {
    const s = lab();
    cmd.startTrainingRun(s, base);
    raiseIncident(s, trainingCase('PLATEAU'), 'company', 'company', { runId: s.training.run!.id });
    expect(openTrainingCase(s)).toBeDefined();
    expect(cmd.cancelTrainingRun(s).ok).toBe(true);
    expect(openTrainingCase(s)).toBeUndefined();
    expect(trainingEventOf('ROBBERY')).toBeUndefined();
  });
});

describe('the plans', () => {
  const spread = (o: number[]) => {
    const mean = o.reduce((a, p, i) => a + p * (i + 1), 0);
    return o.reduce((a, p, i) => a + p * (i + 1 - mean) ** 2, 0);
  };
  it('narrows a proven recipe and widens a new architecture', () => {
    expect(spread(betOdds(0.5, 'recipe'))).toBeLessThan(spread(betOdds(0.5)));
    expect(spread(betOdds(0.5, 'architecture'))).toBeGreaterThan(spread(betOdds(0.5)));
    for (const bet of TRAINING_BET_ORDER)
      expect(betOdds(0.5, bet).reduce((a, b) => a + b, 0)).toBeCloseTo(1);
  });
  it('makes an efficient run’s money go further', () => {
    const s = lab();
    const top = (bet: 'recipe' | 'efficient') => trainingOdds(s, 12, 60_000, 0, bet)[0]!;
    expect(top('efficient')).toBeLessThan(top('recipe') + 0.05);
  });
  it('lands on the star its luck points at', () => {
    expect(starsAt([0.2, 0.2, 0.2, 0.2, 0.2], 0)).toBe(1);
    expect(starsAt([0.2, 0.2, 0.2, 0.2, 0.2], 0.5)).toBe(3);
    expect(starsAt([0.2, 0.2, 0.2, 0.2, 0.2], 0.9999)).toBe(5);
  });
});

describe('the loss curve', () => {
  it('falls, and ends lower for a run that will land well', () => {
    const ends = [0.02, 0.98].map((luck) => {
      const s = lab(5);
      cmd.startTrainingRun(s, { ...base, bet: 'architecture' });
      const run = s.training.run!;
      run.luck = luck;
      run.slots = [];
      while (s.training.run) runTraining(s);
      expect(run.curve!.length).toBeGreaterThan(8);
      expect(run.curve!.at(-1)!).toBeLessThan(run.curve![1]!);
      return run.curve!.at(-1)!;
    });
    expect(ends[1]).toBeLessThan(ends[0]!);
  });
});

describe('judging a model', () => {
  function trained(): GameState {
    const s = lab(2);
    cmd.startTrainingRun(s, { ...base, weeks: 4 });
    play(s);
    return s;
  }
  it('hides the risk until it is tested, then a fix takes most of it out', () => {
    const s = trained();
    const m = modelToJudge(s)!;
    expect(m.eval!.known).toBeUndefined();
    expect(cmd.fixModel(s, m.id).ok).toBe(false);
    expect(cmd.testModel(s, m.id).ok).toBe(true);
    expect(cmd.activateModel(s, m.id).ok).toBe(false);
    for (let i = 0; i < MODEL_EVAL.testWeeks; i++) runModelEvals(s);
    expect(m.eval!.known).toBe(true);
    const risk = m.eval!.risk;
    expect(cmd.fixModel(s, m.id).ok).toBe(true);
    for (let i = 0; i < MODEL_EVAL.fixWeeks; i++) runModelEvals(s);
    expect(m.eval!.risk).toBeCloseTo(risk * MODEL_EVAL.fixKeeps);
    expect(cmd.fixModel(s, m.id).ok).toBe(false);
    expect(cmd.activateModel(s, m.id).ok).toBe(true);
    expect(modelToJudge(s)).toBeUndefined();
  });
  it('makes a risky model more trouble while it serves, and leaves older models alone', () => {
    const s = trained();
    expect(modelRiskMult(s)).toBe(1);
    const m = modelToJudge(s)!;
    cmd.activateModel(s, m.id);
    m.eval!.risk = 0.9;
    expect(riskBand(0.9)).toBe('high');
    expect(modelRiskMult(s)).toBeCloseTo(
      TRAINING_RISK.incidentBase + TRAINING_RISK.incidentSlope * 0.9,
    );
  });
  it('can be shelved', () => {
    const s = trained();
    expect(cmd.shelveModel(s, modelToJudge(s)!.id).ok).toBe(true);
    expect(modelToJudge(s)).toBeUndefined();
  });
});

describe('saves', () => {
  it('finishes a run that began before schema 41 on its own odds', () => {
    const s = lab();
    cmd.startTrainingRun(s, { ...base, weeks: 4 });
    const { id, name, focus, weeks, weeklyBudget, spent, progress, odds, startWeek } =
      s.training.run!;
    s.training.run = { id, name, focus, weeks, weeklyBudget, spent, progress, odds, startWeek };
    delete s.rng.trainingEvents;
    const old = JSON.parse(JSON.stringify(s)) as GameState;
    expect(play(old)).toEqual([]);
    const m = Object.values(old.underwriting.models).find((x) => x.source === 'trained')!;
    expect(m.eval).toBeUndefined();
    expect(cmd.activateModel(old, m.id).ok).toBe(true);
  });
  it('carries a run, its curve and its open question through a save code', () => {
    const s = lab(4);
    cmd.startTrainingRun(s, base);
    for (let i = 0; i < 30 && s.training.run && !openTrainingCase(s); i++) runTraining(s);
    const back = importCode(exportCode(s));
    expect(back.training).toEqual(s.training);
    expect(openTrainingCase(back)).toEqual(openTrainingCase(s));
  });
});
