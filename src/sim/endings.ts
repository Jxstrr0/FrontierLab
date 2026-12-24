// Which ending a career has reached (race update R5, SIMULATION §16.21), and the
// numbers on its one-screen summary. Changes nothing.
import { WEEKS_PER_YEAR } from '../config/balance';
import type { EndingId } from '../data/endings';
import { companyArr } from './arr';
import type { GameState } from './state';
import { activeModel, labCustomers, modelQuality } from './underwriting';
import { companyValuation } from './valuation';

/** The ending this career has come to, or undefined while the race is on. */
export function endingOf(state: GameState): EndingId | undefined {
  if (state.flags.gameOver === 'absorbed') return 'absorbed';
  if (state.flags.gameOver) return undefined;
  const over = state.race.over;
  if (!over) return undefined;
  if (over.by === 'nobody') return 'pause';
  if (over.by !== 'you') return 'second';
  if (over.partner) return 'shared';
  return over.safe ? 'dawn' : 'cost';
}

/** True when an ending is waiting for its front page. */
export const endingDue = (state: GameState): boolean =>
  endingOf(state) !== undefined && !state.race.shown;

export interface CareerSummary {
  years: number;
  arr: number;
  value: number;
  customers: number;
  models: number;
  quality: number;
  offices: number;
  /** World risk when it ended, 0–1. */
  world: number;
}

export function careerSummary(state: GameState): CareerSummary {
  const week = state.race.over?.week ?? state.clock.week;
  return {
    years: Math.max(1, Math.round(week / WEEKS_PER_YEAR)),
    arr: companyArr(state),
    value: companyValuation(state),
    customers: Math.round(labCustomers(state)),
    models: state.training.generation,
    quality: modelQuality(activeModel(state)),
    offices: Object.values(state.branches).filter((b) => b.status === 'open').length,
    world: state.race.over?.world ?? state.race.worldRisk ?? 0,
  };
}
