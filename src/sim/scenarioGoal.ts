// A scenario's goal (race update R6, SIMULATION §27): what it is judged on, how
// the lab stands today, and the verdict at the deadline.
import { DAILY, SCENARIO } from '../config/balance';
import { companyArr } from './arr';
import { raceStanding } from './raceStanding';
import {
  SCENARIO_IDS,
  type Medal,
  type ScenarioMeasure,
  type ScenarioState,
} from './scenarioTypes';
import type { GameState } from './state';
import { activeModel, modelQuality } from './underwriting';

/** What the scenario is judged on, and what bronze, silver and gold take. */
export function scenarioGoal(sc: Pick<ScenarioState, 'id' | 'daily'>): {
  measure: ScenarioMeasure;
  medals: readonly number[];
} {
  return sc.daily ? { measure: 'arr', medals: DAILY.medals[sc.id] } : SCENARIO.goals[sc.id];
}

/** Where the lab stands on its goal today. */
export function scenarioStanding(
  state: GameState,
  sc: ScenarioState,
): { score: number; medal: Medal } {
  const { measure, medals } = scenarioGoal(sc);
  const score = measured(state, measure);
  const medal = state.flags.gameOver ? 0 : medals.filter((m) => score >= m).length;
  return { score, medal: medal as Medal };
}

function measured(state: GameState, measure: ScenarioMeasure): number {
  if (measure === 'arr') return Math.round(companyArr(state));
  if (measure === 'quality') return modelQuality(activeModel(state));
  const { place, gap } = raceStanding(state);
  return place === 1 ? gap : -gap;
}

/** Tick step 15: settles the goal at its deadline, or the week the lab goes under. */
export function judgeScenario(state: GameState): void {
  const sc = state.scenario;
  if (!sc || sc.result) return;
  if (state.clock.week < sc.endWeek && !state.flags.gameOver) return;
  sc.result = { ...scenarioStanding(state, sc), week: state.clock.week };
}

/**
 * A save from outside the game: the scenario is rebuilt from what it should
 * hold, or dropped. A shared daily run loses its day, so it plays on as an
 * ordinary scenario and can't stand in for anybody's daily.
 */
export function tidyScenario(state: GameState): void {
  const raw = state.scenario as Partial<ScenarioState> | undefined;
  delete state.scenario;
  const id = SCENARIO_IDS.find((s) => s === raw?.id);
  const weeks = [raw?.startWeek, raw?.endWeek];
  if (!raw || !id || !weeks.every((w) => Number.isInteger(w) && w! >= 0 && w! < 1e5)) return;
  state.scenario = { id, startWeek: raw.startWeek!, endWeek: raw.endWeek! };
  const r = raw.result;
  if (r && Number.isFinite(r.score) && [0, 1, 2, 3].includes(r.medal) && Number.isInteger(r.week))
    state.scenario.result = { score: r.score, medal: r.medal, week: r.week };
}
