import { describe, expect, it } from 'vitest';
import { DAILY, SCENARIO } from '../../src/config/balance';
import { activateModel } from '../../src/sim/commands';
import { advanceWeeks } from '../../src/sim/engine';
import { newGame } from '../../src/sim/newGame';
import { bestRivalModel } from '../../src/sim/rivalModels';
import { exportCode, importCode, serialize } from '../../src/sim/save/serialize';
import { saveToSlot } from '../../src/sim/save/saveSlot';
import { judgeScenario, scenarioGoal } from '../../src/sim/scenarioGoal';
import { newDailyGame, newScenario } from '../../src/sim/scenarios';
import { SCENARIO_IDS } from '../../src/sim/scenarioTypes';
import { identityGap } from '../helpers/markets';

const opts = { seed: 42, cityId: 'cal' };

describe('scenario starts', () => {
  it.each(SCENARIO_IDS)('%s opens balanced, stays balanced and gives the same lab twice', (id) => {
    const a = newScenario(opts, id);
    const b = newScenario(opts, id);
    expect(identityGap(a)).toBeLessThan(1);
    advanceWeeks(a, 8);
    advanceWeeks(b, 8);
    expect(identityGap(a)).toBeLessThan(1);
    expect(serialize(a)).toBe(serialize(b));
  });

  it('has medals that rise, for a career and a daily', () => {
    for (const id of SCENARIO_IDS)
      for (const { medals } of [scenarioGoal({ id }), scenarioGoal({ id, daily: '2026-12-24' })]) {
        expect(medals).toHaveLength(3);
        expect(medals[0]! < medals[1]! && medals[1]! < medals[2]!).toBe(true);
      }
  });

  it('keeps every country in recession for at least two years', () => {
    const s = newScenario(opts, 'recession');
    expect(s.company.cash).toBe(SCENARIO.recession.startCash);
    for (let w = 0; w < SCENARIO.recession.weeks - 1; w++) {
      advanceWeeks(s, 1);
      for (const c of Object.values(s.world.countries)) expect(c!.phase).toBe('recession');
    }
  });

  it('hands over a failing lab: an open office, a loan and little cash', () => {
    const s = newScenario(opts, 'rescue');
    expect(Object.values(s.branches).filter((b) => b.status === 'open')).toHaveLength(1);
    expect(s.company.cash).toBe(SCENARIO.rescue.cash);
    expect(Object.values(s.corporateDebt.loans)[0]!.balance).toBe(SCENARIO.rescue.loan);
    expect(s.scenario!.endWeek).toBe(s.clock.week + SCENARIO.weeks);
  });

  it('puts every rival two years ahead', () => {
    expect(
      bestRivalModel(newScenario(opts, 'behind'))! - bestRivalModel(newGame(opts))!,
    ).toBeCloseTo(1.1, 5);
  });

  it('publishes a trained model the day it launches, only in Open weights only', () => {
    for (const id of ['open', 'behind'] as const) {
      const s = newScenario(opts, id);
      const u = s.underwriting;
      u.models.mine = {
        ...u.models[u.activeModelId]!,
        id: 'mine',
        name: 'Mine',
        source: 'trained',
      };
      expect(activateModel(s, 'mine').ok).toBe(true);
      expect(u.models.mine!.openWeek).toBe(id === 'open' ? s.clock.week : undefined);
    }
  });
});

describe('the verdict', () => {
  it('settles once, at the deadline, and leaves the lab running', () => {
    const s = newScenario(opts, 'open');
    s.scenario!.endWeek = 3;
    advanceWeeks(s, 2);
    expect(s.scenario!.result).toBeUndefined();
    advanceWeeks(s, 1);
    expect(s.scenario!.result).toMatchObject({ week: 3, medal: 0 });
    advanceWeeks(s, 1);
    expect(s.scenario!.result!.week).toBe(3);
  });

  it('gives no medal to a lab that went under, however big it was', () => {
    const s = newScenario(opts, 'open');
    s.underwriting.models[s.underwriting.activeModelId]!.radar = [12, 12, 12, 12, 12];
    s.flags.gameOver = 'insolvent' as never;
    judgeScenario(s);
    expect(s.scenario!.result!.medal).toBe(0);
  });
});

describe('scenarios and saves', () => {
  it('survives a save code', () => {
    const s = newScenario(opts, 'behind');
    expect(importCode(exportCode(s)).scenario).toEqual(s.scenario);
  });

  it('turns a shared daily run into an ordinary scenario', () => {
    const s = newDailyGame('2026-12-24', 'test');
    expect(s.scenario!.endWeek - s.scenario!.startWeek).toBe(DAILY.weeks);
    expect(importCode(exportCode(s)).scenario!.daily).toBeUndefined();
  });

  it('drops a scenario the game does not have', () => {
    const s = newScenario(opts, 'behind');
    (s.scenario as { id: string }).id = '__proto__';
    expect(importCode(exportCode(s)).scenario).toBeUndefined();
  });

  it('never writes a daily run to a career slot', async () => {
    expect(await saveToSlot('auto', newDailyGame('2026-12-24', 'test'))).toMatch(/daily/);
  });
});
