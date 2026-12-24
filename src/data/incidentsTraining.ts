// Training events as cases (race update R1): the incident modal, its deadlines
// and its delegation already do what a mid-run choice needs, so each event in
// trainingEvents.ts becomes one incident spec here. The line under each choice
// is written from its numbers.
import type { IncidentOptionSpec, IncidentSpec } from './incidents';
import {
  TRAINING_EVENTS,
  type TrainingEffect,
  type TrainingEventSpec,
  type TrainingOption,
} from './trainingEvents';

const AXES = ['Reasoning', 'Speed', 'Breadth', 'Safety', 'Efficiency'];
const PREFIX = 'TRAIN_';

/** Incident type for a training event. */
export const trainingCase = (eventId: string) => PREFIX + eventId;

/** The training event behind an incident type, or undefined for any other case. */
export const trainingEventOf = (type: string): TrainingEventSpec | undefined =>
  type.startsWith(PREFIX) ? TRAINING_EVENTS[type.slice(PREFIX.length)] : undefined;

const weeks = (n: number) => `${Math.abs(n)} week${Math.abs(n) === 1 ? '' : 's'}`;

function oddsWord(score: number): string {
  const size = Math.abs(score) >= 0.1 ? 'Much ' : Math.abs(score) < 0.035 ? 'Slightly ' : '';
  const word = score > 0 ? 'better odds' : 'worse odds';
  return size ? size + word : word[0]!.toUpperCase() + word.slice(1);
}

function riskWord(risk: number): string {
  const size = Math.abs(risk) >= 0.12 ? 'A lot ' : Math.abs(risk) < 0.05 ? 'A little ' : '';
  const word = risk > 0 ? 'more hidden risk' : 'less hidden risk';
  return size ? size + word : word[0]!.toUpperCase() + word.slice(1);
}

/** What an effect does, as short plain sentences. */
export function effectParts(fx: TrainingEffect | undefined): string[] {
  if (!fx) return [];
  const out: string[] = [];
  if (fx.weeks) out.push(fx.weeks > 0 ? `${weeks(fx.weeks)} longer` : `${weeks(fx.weeks)} sooner`);
  if (fx.score) out.push(oddsWord(fx.score));
  if (fx.lift)
    out.push(`${fx.lift > 0 ? '+' : '−'}${Math.round(Math.abs(fx.lift) * 100)}% on the result`);
  fx.axis?.forEach((v, i) => {
    if (v) out.push(`${v > 0 ? '+' : '−'}${Math.abs(v)} ${AXES[i]}`);
  });
  if (fx.risk) out.push(riskWord(fx.risk));
  return out;
}

const sentence = (parts: string[]) => parts.map((p) => `${p}.`).join(' ');

/** The line under a choice. */
export function optionEffect(o: TrainingOption): string {
  const sure = effectParts(o.effect);
  if (!o.gamble) return sentence(sure.length > 0 ? sure : ['No change to the run']);
  const list = (fx: TrainingEffect) => {
    const parts = effectParts(fx).map((p, i) => (i > 0 ? p[0]!.toLowerCase() + p.slice(1) : p));
    return parts.length > 0 ? parts.join(', ') : 'No harm done';
  };
  const pct = Math.round(o.gamble.p * 100);
  return sentence([
    ...sure,
    `${pct}% chance: ${list(o.gamble.win)}`,
    `Otherwise: ${list(o.gamble.lose)}`,
  ]);
}

const toOption = (o: TrainingOption): IncidentOptionSpec => ({
  id: o.id,
  label: o.label,
  effect: optionEffect(o),
  line: 'development',
});

export const TRAINING_SPECS: Record<string, IncidentSpec> = Object.fromEntries(
  Object.values(TRAINING_EVENTS).map((e) => [
    trainingCase(e.id),
    {
      id: trainingCase(e.id),
      title: e.title,
      scope: 'company',
      trigger: 'triggered',
      yours: true,
      cooldownWeeks: 0,
      text: e.text,
      options: e.options.map(toOption),
      worst: e.fallback,
    } satisfies IncidentSpec,
  ]),
);
