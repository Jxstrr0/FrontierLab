// Researchers for scripted strategies (race R3): once there is a Products floor
// and cash for a year of their pay, hire the best free researcher, up to a team
// of TEAM. Nobody poaches, so no strategy starts a feud.
import { RESEARCHERS } from '../../src/config/balance';
import * as cmd from '../../src/sim/commands';
import type { GameState } from '../../src/sim/state';
import {
  allResearchers,
  hireTerms,
  researcherPayroll,
  yourResearchers,
} from '../../src/sim/talent';

const TEAM = 6;
/** Years of the whole team's pay to keep in cash. */
const YEARS_OF_PAY = 4;

export function manageTalent(state: GameState): void {
  if (!state.departments.products || yourResearchers(state).length >= TEAM) return;
  const best = allResearchers(state)
    .filter((r) => !r.employer)
    .sort((a, b) => b.stars - a.stars || (a.id < b.id ? -1 : 1))[0];
  if (!best || best.stars < 2 || TEAM > RESEARCHERS.maxTeam) return;
  const pay = researcherPayroll(state) * 52 + hireTerms(state, best).salary;
  if (state.company.cash > YEARS_OF_PAY * pay) cmd.hireResearcher(state, best.id);
}
