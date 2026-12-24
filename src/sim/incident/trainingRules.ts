// Rules for the cases a training run raises (race update R1, SIMULATION
// §16.12): what each choice costs, what it does to the run, and which way a CPO
// trusted with training leans. Words and numbers are in data/trainingEvents.ts.
import { trainingCase } from '../../data/incidentsTraining';
import {
  TRAINING_EVENTS,
  type TrainingEventSpec,
  type TrainingOption,
} from '../../data/trainingEvents';
import type { GameState, Incident } from '../state';
import { applyEffect, lineUp } from '../trainingRun';
import type { IncidentRule } from './helpers';

export type TrainingLean = TrainingOption['lean'];

/** Which way the CPO leans at each setting of the training style dial. */
const STYLE_LEAN: Record<GameState['executives']['trainingStyle'], TrainingLean> = {
  quantity: 'bold',
  balanced: 'steady',
  quality: 'careful',
};

/** Fills {researcher}, {model} and {rival} in what happened. */
const fill = (text: string, inc: Incident) =>
  text.replace(/\{(\w+)\}/g, (whole, key: string) => String(inc.data[key] ?? whole));

function ruleFor(event: TrainingEventSpec): IncidentRule {
  const option = (id: string) => event.options.find((o) => o.id === id)!;
  return {
    costs: (state) =>
      Object.fromEntries(
        event.options.map((o) => [o.id, (o.cost ?? 0) * (state.training.run?.weeklyBudget ?? 0)]),
      ),
    apply(state, inc, optionId, rng) {
      const run = state.training.run;
      if (!run || run.id !== inc.data.runId) return undefined;
      const o = option(optionId);
      const cost = inc.options.find((x) => x.id === optionId)?.cost ?? 0;
      run.spent += cost;
      applyEffect(run, o.effect);
      if (o.then) lineUp(run, o.then);
      const beat = run.beats?.find((b) => b.event === event.id);
      if (beat) beat.option = o.id;
      if (!o.gamble) return o.after && fill(o.after, inc);
      const won = rng.chance(o.gamble.p);
      applyEffect(run, won ? o.gamble.win : o.gamble.lose);
      if (beat) beat.won = won;
      return fill(won ? o.gamble.won : o.gamble.lost, inc);
    },
  };
}

export const TRAINING_RULES: Record<string, IncidentRule> = Object.fromEntries(
  Object.values(TRAINING_EVENTS).map((e) => [trainingCase(e.id), ruleFor(e)]),
);

/** The choice that leans `lean`, else the steadiest one that can be paid for. */
export function leaningChoice(
  state: GameState,
  inc: Incident,
  event: TrainingEventSpec,
  lean: TrainingLean,
): string {
  const order: TrainingLean[] = [lean, 'steady', 'careful', 'bold'];
  for (const want of order) {
    const o = event.options.find((x) => x.lean === want);
    const cost = inc.options.find((x) => x.id === o?.id)?.cost ?? 0;
    if (o && cost <= state.company.cash) return o.id;
  }
  return event.fallback;
}

/** What a CPO trusted with Routine training runs decides (§17.2). */
export const cpoTrainingChoice = (state: GameState, inc: Incident, event: TrainingEventSpec) =>
  leaningChoice(state, inc, event, STYLE_LEAN[state.executives.trainingStyle]);
