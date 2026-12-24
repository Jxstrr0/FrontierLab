// How a CPO trusted with Models handles a newly trained one (race update R1,
// SIMULATION §16.12): the training style dial says whether it is tested before
// it ships and how much hidden risk they will put up with.
import { CPO_TRAINING } from '../config/balance';
import { fixModel, testModel } from './commands/training';
import { riskBand } from './modelEval';
import type { GameState, UnderwritingModel } from './state';

/** Takes the next step on a model the CPO wants to ship; true once it is clear to launch. */
export function clearToShip(state: GameState, m: UnderwritingModel): boolean {
  const e = m.eval;
  if (!e || m.launchedWeek !== undefined) return true;
  if (e.job) return false;
  const { tests, fixes } = CPO_TRAINING.styles[state.executives.trainingStyle];
  if (tests && !e.known) return !testModel(state, m.id).ok;
  if (e.known && !e.fixed && (fixes as readonly string[]).includes(riskBand(e.risk)))
    return !fixModel(state, m.id).ok;
  return true;
}
