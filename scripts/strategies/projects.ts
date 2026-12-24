// Frontier projects for scripted strategies (§16.14): with no project under
// way, start the first one in list order that can start, once cash holds
// CASH_MULT times its price, so the late game's cash has somewhere to go. When
// the regulator's tier slips to Watch or worse, the Safety Institute goes first.
import {
  FRONTIER_PROJECT_LIST,
  FRONTIER_PROJECTS_BY_ID,
  THRESHOLD_ID,
} from '../../src/data/frontierProjects';
import type { FinalMode } from '../../src/data/raceWorld';
import * as cmd from '../../src/sim/commands';
import { projectBlock } from '../../src/sim/projects';
import { modeBlock } from '../../src/sim/threshold';
import type { GameState } from '../../src/sim/state';

/** Start a project only with this many times its price in cash. */
const CASH_MULT = 2;

/** The share of the final run's price in hand before it starts; the rest comes from income. */
const FINAL_CASH = { careful: 0.6, shared: 0.6, rush: 0.35 };

/** Tiers at which a strategy builds the Safety Institute before anything else. */
const SAFETY_FIRST = new Set(['watch', 'restricted', 'critical']);

export function manageProjects(
  state: GameState,
  mode: FinalMode = 'careful',
  instituteFirst = false,
  cashMult: number = CASH_MULT,
): void {
  if (state.projects.active) return;
  // The finish line comes first once it's in reach (race R3).
  const goal = FRONTIER_PROJECTS_BY_ID[THRESHOLD_ID]!;
  if (!projectBlock(state, goal)) {
    const how = modeBlock(state, mode) ? 'rush' : mode;
    if (state.company.cash >= FINAL_CASH[mode] * cmd.projectPrice(state, goal.id))
      cmd.startProject(state, goal.id, how);
    return;
  }
  const order =
    instituteFirst || SAFETY_FIRST.has(state.company.tier)
      ? [...FRONTIER_PROJECT_LIST].sort((a, b) => +(b.id === 'institute') - +(a.id === 'institute'))
      : FRONTIER_PROJECT_LIST;
  for (const spec of order) {
    if (projectBlock(state, spec)) continue;
    if (state.company.cash < cashMult * cmd.projectPrice(state, spec.id)) return;
    cmd.startProject(state, spec.id);
    return;
  }
}
