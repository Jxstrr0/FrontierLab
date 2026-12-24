// Products floor commands for training runs (stage C6b, SIMULATION §16.12):
// start a run on the next model generation, or cancel it. One run at a time.
// Then what to do with the model that comes out: test it, fix it or shelve it.
import { DEV_TERMS, MODEL_EVAL, MODEL_NAME_MAX, TRAINING } from '../../config/balance';
import { newId } from '../ids';
import { spend } from '../ledger';
import { roundToStep } from '../math';
import { evalCost } from '../modelEval';
import { pauseBlock } from '../safety';
import type { GameState } from '../state';
import { trainingEventOf } from '../../data/incidentsTraining';
import { TRAINING_BETS, type TrainingBet } from '../../data/trainingBets';
import { trainingScore } from '../training';
import { betOdds, openRun } from '../trainingRun';
import { fail, money, ok, type CommandResult } from './result';

export interface StartTrainingInput {
  name: string;
  /** Radar axis to favour (0 Reasoning … 4 Efficiency). */
  focus: number;
  weeks: number;
  weeklyBudget: number;
  /** The plan it is bet on; Proven recipe when left out. */
  bet?: TrainingBet;
}

export function startTrainingRun(
  state: GameState,
  input: StartTrainingInput,
): CommandResult<{ runId: string; odds: number[] }> {
  if (!state.departments.products) return fail('Training runs need a Products floor at HQ.');
  if (state.training.run) return fail('A training run is already under way.');
  const paused = pauseBlock(state);
  if (paused) return fail(paused);
  const name = input.name.trim();
  if (!name) return fail('Give the new model a name.');
  if (name.length > MODEL_NAME_MAX) return fail(`Names can be up to ${MODEL_NAME_MAX} characters.`);
  if (!Number.isInteger(input.focus) || input.focus < 0 || input.focus > 4)
    return fail('Pick what to focus on.');
  if (!(DEV_TERMS as readonly number[]).includes(input.weeks))
    return fail(`Training time is ${DEV_TERMS.join(', ')} weeks.`);
  if (!Number.isFinite(input.weeklyBudget)) return fail('Enter a weekly budget.');
  const weeklyBudget = roundToStep(input.weeklyBudget, TRAINING.budgetStep);
  if (weeklyBudget < TRAINING.minWeekly)
    return fail(`The weekly budget starts at ${money(state, TRAINING.minWeekly)}.`);
  if (state.company.cash < weeklyBudget)
    return fail(`You need ${money(state, weeklyBudget)} in cash for the first week.`);
  const bet = input.bet ?? 'recipe';
  if (!TRAINING_BETS[bet]) return fail('Pick a plan for the run.');
  const score = trainingScore(state, input.weeks, weeklyBudget, input.focus, bet);
  const odds = betOdds(score, bet);
  const id = newId(state, 'train');
  state.training.run = {
    id,
    name,
    focus: input.focus,
    weeks: input.weeks,
    weeklyBudget,
    spent: 0,
    progress: 0,
    odds,
    score,
    startWeek: state.clock.week,
    ...openRun(state, input.weeks, bet),
  };
  return ok({ runId: id, odds });
}

/** Stops the training run. Money already spent is gone. */
export function cancelTrainingRun(state: GameState): CommandResult {
  if (!state.training.run) return fail('No training run is under way.');
  delete state.training.run;
  // A question about a run that no longer exists needs no answer.
  state.incidents.active = state.incidents.active.filter((i) => !trainingEventOf(i.type));
  return ok();
}

/** Tests a trained model for hidden risk (MODEL_EVAL): a few weeks and a share of what it cost. */
export const testModel = (state: GameState, modelId: string) => startJob(state, modelId, 'test');

/** Trains the known problems out of a tested model: weeks, money and a little quality. */
export const fixModel = (state: GameState, modelId: string) => startJob(state, modelId, 'fix');

function startJob(state: GameState, modelId: string, kind: 'test' | 'fix'): CommandResult {
  const m = state.underwriting.models[modelId];
  if (!m?.eval) return fail('Only models you trained can be tested.');
  if (!state.departments.products) return fail('Testing needs a Products floor at HQ.');
  const paused = pauseBlock(state);
  if (paused) return fail(paused);
  if (m.eval.job) return fail(`${m.name} is already in the lab.`);
  if (kind === 'test' && m.eval.known) return fail(`${m.name} has been tested.`);
  if (kind === 'fix' && !m.eval.known) return fail('Test it first, so there is something to fix.');
  if (kind === 'fix' && m.eval.fixed) return fail(`${m.name} has been fixed once already.`);
  if (state.underwriting.activeModelId === modelId && kind === 'fix')
    return fail('It is serving customers. Switch to another model first.');
  const cost = evalCost(m.eval, kind);
  if (state.company.cash < cost) return fail(`You need ${money(state, cost)} in cash.`);
  spend(state, 'development', cost);
  delete m.eval.shelved;
  m.eval.job = { kind, weeksLeft: kind === 'test' ? MODEL_EVAL.testWeeks : MODEL_EVAL.fixWeeks };
  return ok();
}

/** Sets a trained model aside: it stays in Manage models but stops asking for a decision. */
export function shelveModel(state: GameState, modelId: string): CommandResult {
  const m = state.underwriting.models[modelId];
  if (!m?.eval) return fail('Only models you trained can be shelved.');
  if (state.underwriting.activeModelId === modelId) return fail('It is serving customers.');
  delete m.eval.job;
  m.eval.shelved = true;
  return ok();
}
