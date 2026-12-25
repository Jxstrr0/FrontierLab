// The race screen's next step (SCREENS §28b): profit, a Products floor, a run,
// then shipping, and nothing once the first model is out.
import { describe, expect, it } from 'vitest';
import * as cmd from '../../src/sim/commands';
import { advanceWeeks } from '../../src/sim/engine';
import { newGame } from '../../src/sim/newGame';
import { raceNextStep } from '../../src/sim/raceNext';
import { addTrainedModel } from '../helpers/incidents';
import { openScriptedBranch } from '../helpers/scenario';

describe('the next step in the race', () => {
  it('asks for profit first, then the floor, then a run', () => {
    const s = newGame({ seed: 42, cityId: 'cal' });
    expect(raceNextStep(s)).toBe('profit');
    openScriptedBranch(s, 'midtown');
    advanceWeeks(s, 4);
    // A young office loses money: no advice to add an HQ on top of it.
    expect(raceNextStep(s)).toBe('profit');
    for (const w of s.history.weekly) w.netIncome = 100;
    expect(raceNextStep(s)).toBe('floor');
    const listing = Object.values(s.world.officeListings).find((o) => o.cityId === 'cal')!;
    expect(cmd.leaseOffice(s, listing.id, ['products']).ok).toBe(true);
    expect(raceNextStep(s)).toBe('train');
    expect(
      cmd.startTrainingRun(s, { name: 'Gen 1', focus: 0, weeks: 8, weeklyBudget: 20_000 }).ok,
    ).toBe(true);
    expect(raceNextStep(s)).toBe('wait');
  });

  it('leaves it to the final run once a model has been trained, or the race is over', () => {
    const s = newGame({ seed: 42, cityId: 'cal' });
    addTrainedModel(s, 'm1');
    expect(raceNextStep(s)).toBeUndefined();
    const over = newGame({ seed: 42, cityId: 'cal' });
    over.race.over = { by: 'you' } as unknown as typeof over.race.over;
    expect(raceNextStep(over)).toBeUndefined();
  });
});
