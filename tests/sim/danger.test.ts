// Danger (race update R4, SIMULATION §16.20): the grace year, what falling
// behind costs, its warning, the buyout offer, and a safety tier that bites.
import { describe, expect, it } from 'vitest';
import { BUYOUT, FALLING_BEHIND, SAFETY_BITE } from '../../src/config/balance';
import * as cmd from '../../src/sim/commands';
import {
  dangerChurn,
  lag,
  lagMorale,
  lagSignups,
  runDanger,
  safetyBiteQuarter,
} from '../../src/sim/danger';
import { newGame } from '../../src/sim/newGame';
import { migrations } from '../../src/sim/save/migrations';
import { hashSeed } from '../../src/sim/rng';
import { founderStake } from '../../src/sim/shares';
import type { GameState } from '../../src/sim/state';
import { activeModel, modelQuality } from '../../src/sim/underwriting';
import { companyValuation } from '../../src/sim/valuation';
import { gameWithFloors } from '../helpers/productsFloor';

/** A lab past its grace year whose best rival is `gap` points ahead. */
function behind(gap: number, s: GameState = newGame({ seed: 1, cityId: 'cal' })): GameState {
  s.clock.week = 60;
  const top = modelQuality(activeModel(s)) + gap;
  for (const r of Object.values(s.rivals)) if (r.model) r.model.quality = top;
  return s;
}
const events = (s: GameState, type: string) => s.events.log.filter((e) => e.type === type);

describe('falling behind', () => {
  it('costs nothing in the first year, whatever the gap', () => {
    const s = behind(6);
    s.clock.week = FALLING_BEHIND.graceWeeks - 1;
    expect(lag(s)).toBe(0);
    expect(lagSignups(s)).toBe(1);
  });

  it('costs nothing close behind, a little further back and everything far back', () => {
    const { free, span } = FALLING_BEHIND;
    expect(lag(behind(free))).toBeCloseTo(0);
    expect(lag(behind(free + span / 2))).toBeCloseTo(0.5);
    const far = behind(free + span * 2);
    expect(lag(far)).toBe(1);
    expect(lagSignups(far)).toBeCloseTo(1 - FALLING_BEHIND.signups);
    expect(dangerChurn(far)).toBeCloseTo(1 + FALLING_BEHIND.churn);
    expect(lagMorale(far)).toBeCloseTo(FALLING_BEHIND.morale);
  });

  it('warns before it starts to cost, once, and again after you catch up', () => {
    const s = behind(FALLING_BEHIND.warnAt + 0.01);
    expect(lag(s)).toBe(0);
    runDanger(s);
    runDanger(s);
    expect(events(s, 'FALLING_BEHIND')).toHaveLength(1);
    runDanger(behind(0, s));
    runDanger(behind(FALLING_BEHIND.warnAt + 0.01, s));
    expect(events(s, 'FALLING_BEHIND')).toHaveLength(2);
  });

  it('gives an old career a year of grace from the day it loads', () => {
    const s = behind(5);
    s.clock.week = 900;
    const raw = JSON.parse(JSON.stringify(s));
    raw.race = {};
    const up = migrations[42]!(raw) as unknown as GameState;
    expect(lag(up)).toBe(0);
    up.clock.week += FALLING_BEHIND.graceWeeks;
    expect(lag(up)).toBe(1);
  });
});

describe('the buyout offer', () => {
  function offered(): GameState {
    const s = behind(5);
    for (let i = 0; i < BUYOUT.afterWeeks; i++) {
      expect(s.incidents.active.some((x) => x.type === 'BUYOUT_OFFER')).toBe(false);
      s.clock.week += 1;
      runDanger(s);
    }
    return s;
  }
  const open = (s: GameState) => s.incidents.active.find((x) => x.type === 'BUYOUT_OFFER')!;

  it('comes to a lab far behind for months, and a refusal only lowers the next one', () => {
    const s = offered();
    const first = open(s);
    expect(String(first.data.text)).not.toMatch(/\{\w+\}/);
    expect(cmd.resolveIncident(s, first.id, 'refuse').ok).toBe(true);
    expect(s.flags.gameOver).toBeUndefined();
    runDanger(s);
    expect(open(s)).toBeUndefined();
    s.clock.week += BUYOUT.everyWeeks;
    runDanger(s);
    expect(Number(open(s).data.price)).toBeLessThan(Number(first.data.price));
  });

  it('ends the career when you sell, and pays your share', () => {
    const s = offered();
    const cash = s.personal.cash;
    const price = companyValuation(s) * BUYOUT.share;
    expect(cmd.resolveIncident(s, open(s).id, 'sell').ok).toBe(true);
    expect(s.flags.gameOver).toBe('absorbed');
    expect(s.personal.cash - cash).toBeCloseTo(price * founderStake(s), -4);
    expect(events(s, 'LAB_SOLD')).toHaveLength(1);
  });
});

describe('a safety tier nobody trusts', () => {
  it('drives customers away at Restricted and more at Critical', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    const at = (tier: GameState['company']['tier']) => {
      s.company.tier = tier;
      return dangerChurn(s);
    };
    expect(at('watch')).toBe(1);
    expect(at('restricted')).toBeGreaterThan(1);
    expect(at('critical')).toBe(SAFETY_BITE.churn.critical);
  });

  it('loses researchers at Critical, and nobody at Adequate', () => {
    const quits = (tier: GameState['company']['tier']) => {
      let n = 0;
      for (let seed = 1; seed <= 20; seed++) {
        const { s } = gameWithFloors(['products']);
        s.company.tier = tier;
        s.rng.danger = hashSeed(seed, 'danger');
        Object.values(s.talent.researchers)[0]!.employer = { type: 'player' };
        safetyBiteQuarter(s);
        n += events(s, 'RESEARCHER_QUIT').length;
      }
      return n;
    };
    expect(quits('adequate')).toBe(0);
    expect(quits('critical')).toBeGreaterThan(8);
  });
});
