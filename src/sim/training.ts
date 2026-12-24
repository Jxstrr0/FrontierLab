// Training runs (stage C6b, SIMULATION §16.12): the Products team trains the
// next generation of the lab's AI model. A run uses the development terms and
// star odds (§16.6) on its own budget scale, pays its budget as it progresses,
// and on finishing adds a lift to every radar value of the house model (more
// on the chosen focus axis). The result is a new trained model in Manage
// Models; using it takes the usual two-week switch. Tick step 7.
// Since the race update (R1) a run is bet on a plan, things happen on the way
// (trainingRun.ts, incident/trainingRules.ts) and the model that comes out can
// hide risk until it is tested (modelEval.ts).
import { TRAINING, TRAINING_RISK, TRAINING_SLOTS } from '../config/balance';
import { trainingCase, trainingEventOf } from '../data/incidentsTraining';
import { TRAINING_BETS, type TrainingBet } from '../data/trainingBets';
import type { TrainingEventSpec } from '../data/trainingEvents';
import type { Pentagon } from '../data/types';
import { devScore, devSpeed } from './development';
import { pushEvent } from './events';
import { frontierCostMult } from './frontier';
import { newId } from './ids';
import { raiseIncident, resolveWith } from './incidents';
import { spend } from './ledger';
import { bestRivalModel } from './rivalModels';
import { stream } from './rng';
import { isPaused, safetyStrength } from './safety';
import { cpoTrainingBonus, researchBonus, yourResearchers } from './talent';
import { betOdds, dueEvent, runLift, starsAt, traceLoss } from './trainingRun';
import { clamp } from './math';
import type { GameState, TrainingRun, UnderwritingModel } from './state';
import { activeModel, customFigures, modelQuality, trainedRadar } from './underwriting';

/**
 * The score behind a run's odds: §16.6's devScore with today's team, plus the
 * CPO's and your researchers' lift (§16.13, C6c). Past the frontier's
 * fromQuality the budget counts as budget ÷ frontierCostMult (§16.12), and an
 * Efficient run gets more out of every dollar.
 */
export function trainingScore(
  state: GameState,
  weeks: number,
  weeklyBudget: number,
  focus?: number,
  bet?: TrainingBet,
): number {
  const value = bet ? TRAINING_BETS[bet].value : 1;
  return (
    devScore(
      state,
      weeks,
      (weeklyBudget * value) / frontierCostMult(state),
      TRAINING.minWeekly,
      TRAINING.maxBudgetScoreAt,
    ) +
    cpoTrainingBonus(state) +
    researchBonus(state, focus)
  );
}

/** Star odds [1★..5★] for a run started now on `bet`. */
export function trainingOdds(
  state: GameState,
  weeks: number,
  weeklyBudget: number,
  focus?: number,
  bet?: TrainingBet,
): number[] {
  return betOdds(trainingScore(state, weeks, weeklyBudget, focus, bet), bet);
}

/** The budget that earns the full budget score at today's frontier cost (the slider's top). */
export function trainingBudgetTop(state: GameState): number {
  return TRAINING.maxBudgetScoreAt * frontierCostMult(state);
}

/** The lift a run of `stars` gives on a bet, before anything happens to it. */
export function trainingLift(stars: number, focus: number, bet?: TrainingBet): Pentagon {
  return runLift({ focus, bet } as TrainingRun, stars);
}

/** Calendar weeks left on the run at the current Products coverage. */
export function trainingWeeksLeft(state: GameState, run: TrainingRun): number {
  return Math.ceil((run.weeks - run.progress) / devSpeed(state));
}

/** Tick step 7: the run pays for the progress it makes and finishes at its term. Pauses without a Products floor. */
export function runTraining(state: GameState): void {
  const run = state.training.run;
  // No Products floor, or a mandated pause (C7a): the run waits.
  if (!run || !state.departments.products || isPaused(state)) return;
  const step = Math.min(devSpeed(state), run.weeks - run.progress);
  const cost = run.weeklyBudget * step;
  spend(state, 'development', cost);
  run.spent += cost;
  run.progress = Math.min(run.weeks, run.progress + step);
  traceLoss(state, run);
  // A question still open when the run would end is settled first: it can buy more weeks.
  if (run.progress >= run.weeks) settleOpen(state);
  if (run.progress >= run.weeks) return finishTraining(state, run);
  if (openTrainingCase(state)) return;
  const event = dueEvent(state, run);
  if (event) raiseEvent(state, run, event);
}

/** The training question waiting for an answer, if any. */
export const openTrainingCase = (state: GameState) =>
  state.incidents.active.find((i) => trainingEventOf(i.type));

/** Settles an open training question with its fallback. */
function settleOpen(state: GameState): void {
  const open = openTrainingCase(state);
  if (open) resolveWith(state, open, trainingEventOf(open.type)!.fallback, 'deadline');
}

function raiseEvent(state: GameState, run: TrainingRun, event: TrainingEventSpec): void {
  const rng = stream(state, 'trainingEvents');
  const team = yourResearchers(state);
  const data: Record<string, string> = { runId: run.id, model: run.name };
  if (team.length > 0) data.researcher = rng.pick(team).name;
  const best = bestRivalModel(state);
  const rival = Object.values(state.rivals).find(
    (r) => r.status === 'active' && r.model?.quality === best,
  );
  if (rival) data.rival = rival.name;
  data.title = event.title.replace(/\{(\w+)\}/g, (whole, key: string) => data[key] ?? whole);
  run.beats?.push({ event: event.id, at: (run.curve?.length ?? 1) - 1 });
  if (event.spike) run.bump = (run.bump ?? 0) + event.spike;
  const type = trainingCase(event.id);
  raiseIncident(state, type, 'company', 'company', data, TRAINING_SLOTS.deadlineWeeks);
}

/** The run is done: a new trained model built on the house model, with the run's lift added. */
function finishTraining(state: GameState, run: TrainingRun): void {
  delete state.training.run;
  const rng = stream(state, 'training');
  // Runs from before schema 41 have no luck of their own: they draw it now.
  const stars = starsAt(run.odds, run.luck ?? rng.next());
  const house = activeModel(state);
  const lift = runLift(run, stars);
  const prior = house.lift ?? [0, 0, 0, 0, 0];
  const id = newId(state, 'model');
  const model: UnderwritingModel = {
    id,
    name: run.name,
    source: 'trained',
    mix: { ...house.mix },
    radar: [0, 0, 0, 0, 0],
    costPerCustomer: customFigures(state, house.mix, 'custom').costPerCustomer,
    lift: prior.map((v, i) => v + lift[i]!) as Pentagon,
    generation: state.training.generation + 1,
    trainedWeek: state.clock.week,
  };
  if (run.risk !== undefined) {
    const R = TRAINING_RISK;
    const cover = Math.min(1, safetyStrength(state));
    const risk = run.risk * (1 + R.safetyCut * (1 - 2 * cover)) + rng.normal(0, R.sigma);
    model.eval = {
      stars,
      spent: run.spent,
      risk: clamp(risk, 0.02, 1),
      bet: run.bet,
      beats: run.beats,
    };
  }
  model.radar = trainedRadar(state, model);
  state.underwriting.models[id] = model;
  state.training.generation += 1;
  const quality = modelQuality(model);
  pushEvent(
    state,
    'MODEL_TRAINED',
    { modelId: id, name: run.name, stars, quality, leads: quality > (bestRivalModel(state) ?? 0) },
    2,
  );
}
