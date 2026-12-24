// The Threshold (race update R3, SIMULATION §16.19): the finish line. Yours is
// the last frontier project with a way of running it, three questions on the
// way and a serious entry price in model, compute, people and money. Rivals far
// enough along start runs of their own. The first to finish ends the race.
import { FINAL_STEPS, THRESHOLD as T, WORLD_RISK } from '../config/balance';
import { THRESHOLD_ID } from '../data/frontierProjects';
import { FINAL_ORDER } from '../data/incidentsFinal';
import type { FinalMode } from '../data/raceWorld';
import { capacityGpus } from './compute';
import { pushEvent } from './events';
import { raiseIncident } from './incidents';
import { clamp } from './math';
import { raceOf, waitsOutPause } from './raceRecord';
import { moveWorldRisk, worldRisk } from './raceWorld';
import { stream } from './rng';
import type { GameState, RaceResult, RivalBank } from './state';
import { yourResearchers } from './talent';
import { activeModel, modelQuality } from './underwriting';

/** One thing the final run asks of you, for the checklist on the race panel. */
export interface Need {
  id: 'model' | 'gpus' | 'people' | 'stars';
  have: number;
  want: number;
  met: boolean;
}

export function thresholdNeeds(state: GameState): Need[] {
  const team = yourResearchers(state);
  const need = (id: Need['id'], have: number, want: number): Need => ({
    id,
    have,
    want,
    met: have >= want,
  });
  return [
    need('model', modelQuality(activeModel(state)), T.quality),
    need('gpus', capacityGpus(state), T.gpus),
    need('people', team.length, T.researchers),
    need(
      'stars',
      team.reduce((n, r) => n + r.stars, 0),
      T.stars,
    ),
  ];
}

const NEED_TEXT: Record<Need['id'], string> = {
  model: `Needs a model of ${T.quality} or better.`,
  gpus: `Needs ${T.gpus.toLocaleString('en-US')} GPUs in your pool.`,
  people: `Needs ${T.researchers} researchers.`,
  stars: `Needs researchers with ${T.stars} stars between them.`,
};

/** Why the final run can't start for reasons of the race's own, or undefined. */
export function thresholdBlock(state: GameState): string | undefined {
  if (state.race.over) return 'The Threshold has been crossed.';
  const short = thresholdNeeds(state).find((n) => !n.met);
  return short && NEED_TEXT[short.id];
}

/** The lab a shared run would be with: the friendliest one you have a truce with. */
export function sharedPartner(state: GameState): RivalBank | undefined {
  return Object.values(state.rivals)
    .filter((r) => r.status === 'active' && (r.race?.truceUntil ?? -1) > state.clock.week)
    .sort((a, b) => b.race!.regard - a.race!.regard || (a.id < b.id ? -1 : 1))[0];
}

/** Why this way of running it isn't open, or undefined. */
export function modeBlock(state: GameState, mode: FinalMode): string | undefined {
  const tier = state.company.tier;
  if (mode === 'careful' && tier !== 'adequate' && tier !== 'strong')
    return 'Your safety tier is under Adequate.';
  if (mode === 'shared' && !sharedPartner(state)) return 'No lab has a truce with you.';
  return undefined;
}

/** Your run has begun (commands/projects.ts): set its risk and tell the world. */
export function beginFinal(state: GameState, mode: FinalMode): void {
  const partner = mode === 'shared' ? sharedPartner(state) : undefined;
  const model = activeModel(state);
  const active = state.projects.active!;
  const m = T.modes[mode];
  active.cost *= m.cost;
  active.weeks = Math.round(active.weeks * m.weeks);
  state.race.final = {
    mode,
    risk: m.risk + T.modelShare * (model.eval?.risk ?? 0),
    asked: 0,
    ...(partner ? { partner: partner.id } : {}),
  };
  pushEvent(
    state,
    'FINAL_RUN_STARTED',
    { lab: state.meta.bankName, mode, partner: partner?.name ?? '', weeks: active.weeks },
    2,
  );
}

/** Tick step 7, after the projects: your questions, their runs, and the finish. */
export function runThreshold(state: GameState): void {
  if (state.race.over) return;
  const active = state.projects.active;
  if (tooDangerous(state)) return stopRace(state);
  if (state.race.final && active?.id !== THRESHOLD_ID) {
    if (state.projects.done.includes(THRESHOLD_ID)) return cross(state);
    delete state.race.final; // Cancelled.
  }
  if (state.race.final && active) askNext(state, active.weeksDone / active.weeks);
  rivalFinals(state);
}

/** World risk has sat at the top of the gauge for too long. */
function tooDangerous(state: GameState): boolean {
  const race = state.race;
  race.redWeeks = worldRisk(state) >= WORLD_RISK.stopAt ? (race.redWeeks ?? 0) + 1 : 0;
  return race.redWeeks >= WORLD_RISK.stopWeeks;
}

/** The Long Pause: every run at the Threshold ends, yours included, and nobody wins. */
function stopRace(state: GameState): void {
  if (state.projects.active?.id === THRESHOLD_ID) delete state.projects.active;
  delete state.race.final;
  for (const r of Object.values(state.rivals)) if (r.race) delete r.race.final;
  state.race.over = {
    by: 'nobody',
    week: state.clock.week,
    world: worldRisk(state),
    safe: false,
  };
  pushEvent(state, 'RACE_STOPPED', { lab: state.meta.bankName }, 1);
}

function askNext(state: GameState, share: number): void {
  const run = state.race.final!;
  const at = FINAL_STEPS.at[run.asked];
  if (at === undefined || share < at) return;
  const type = FINAL_ORDER[run.asked]!;
  run.asked += 1;
  raiseIncident(state, type, 'company', 'company');
}

function cross(state: GameState): void {
  const run = state.race.final!;
  const world = worldRisk(state);
  const partner = run.partner ? state.rivals[run.partner] : undefined;
  finish(state, {
    by: 'you',
    week: state.clock.week,
    mode: run.mode,
    risk: run.risk,
    world,
    safe: run.risk < T.safeRisk && world < T.safeWorld,
    ...(partner ? { partner: partner.id } : {}),
  });
  delete state.race.final;
}

/** The race is over: remember how, and print it. */
function finish(state: GameState, result: RaceResult): void {
  state.race.over = result;
  const rival = result.by === 'you' ? undefined : state.rivals[result.by];
  pushEvent(
    state,
    result.by === 'you' ? 'THRESHOLD_YOURS' : 'THRESHOLD_THEIRS',
    {
      lab: state.meta.bankName,
      rivalId: rival?.id ?? '',
      rival: rival?.name ?? '',
      leader: rival?.ceo ?? '',
      model: rival?.model?.name ?? activeModel(state).name,
      partner: state.rivals[result.partner ?? '']?.name ?? '',
      safe: result.safe,
    },
    1,
  );
}

const field = (state: GameState): RivalBank[] =>
  Object.values(state.rivals)
    .filter((r) => r.status === 'active' && r.model)
    .sort((a, b) => b.model!.quality - a.model!.quality || (a.id < b.id ? -1 : 1));

/** The rival nearest the finish on a run of its own, if any. */
export const rivalOnFinal = (state: GameState): RivalBank | undefined =>
  field(state)
    .filter((r) => r.race?.final)
    .sort((a, b) => finalLeft(a) - finalLeft(b))[0];

const finalLeft = (r: RivalBank) => r.race!.final!.weeks - r.race!.final!.done;

function rivalFinals(state: GameState): void {
  for (const r of field(state)) {
    const race = raceOf(state, r);
    if (!race.final || waitsOutPause(state, race)) continue;
    race.final.done += 1;
    if (race.final.done < race.final.weeks) continue;
    finish(state, {
      by: r.id,
      week: state.clock.week,
      world: worldRisk(state),
      safe: race.risk < T.safeRisk && worldRisk(state) < T.safeWorld,
    });
    return;
  }
}

/** Quarter start: what is hiding in your run may show itself, and cost weeks to put right. */
function slip(state: GameState): void {
  const run = state.race.final;
  const active = state.projects.active;
  if (!run || active?.id !== THRESHOLD_ID) return;
  if (!stream(state, 'race').chance(run.risk * T.slip)) return;
  stepFinal(state, T.slipWeeks, 0);
  moveWorldRisk(state, T.slipWorld);
  pushEvent(state, 'FINAL_RUN_SLIPPED', { lab: state.meta.bankName, weeks: T.slipWeeks }, 2);
}

/** Quarter start: the best rival, far enough along, may begin its own final run. */
export function rivalFinalsQuarter(state: GameState): void {
  if (state.race.over) return;
  slip(state);
  if (rivalOnFinal(state)) return;
  const best = field(state)[0];
  if (!best || best.model!.quality < T.rivalQuality) return;
  if (best.id === state.race.final?.partner) return;
  if (!stream(state, 'race').chance(T.rivalStarts)) return;
  const race = raceOf(state, best);
  race.final = { startWeek: state.clock.week, weeks: T.rivalWeeks[race.style], done: 0 };
  pushEvent(
    state,
    'RIVAL_FINAL_STARTED',
    { rivalId: best.id, rival: best.name, leader: best.ceo, weeks: race.final.weeks },
    2,
  );
}

/** A blow-up on its final run costs a rival half a year. */
export function setBackFinal(r: RivalBank): void {
  const final = r.race?.final;
  if (final) final.done = Math.max(0, final.done - T.rivalSetback);
}

/** An answer on your final run: weeks on the project and hidden risk. */
export function stepFinal(state: GameState, weeks: number, risk: number): void {
  const run = state.race.final;
  const active = state.projects.active;
  if (!run || active?.id !== THRESHOLD_ID) return;
  run.risk = clamp(run.risk + risk, 0, 1);
  const next = Math.max(active.weeksDone + T.minWeeksLeft, active.weeks + weeks);
  // The weekly payment stays the same: more weeks cost more, fewer cost less.
  active.cost *= next / active.weeks;
  active.weeks = next;
}
