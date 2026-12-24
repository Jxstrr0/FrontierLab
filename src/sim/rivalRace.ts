// Rivals as racers (race update R2, SIMULATION §16.17): each lab's style and
// how its leader feels about you, and the moves they make between releases:
// blow-ups, building on your open weights, leaks that spoil a launch, a call to
// pause and a research truce. Releases themselves are in rivalModels.ts.
import { RACE, RACE_ASKS, RACE_STYLE_NUMBERS, WORLD_RISK } from '../config/balance';
import { RACE_WORDS, type RaceStyle } from '../data/raceStyles';
import { pushEvent } from './events';
import { addEffect } from './incident/effects';
import { raiseIncident } from './incidents';
import { leaderboard } from './leaderboard';
import { clamp } from './math';
import { atFront, moveWorldRisk } from './raceWorld';
import { setBackFinal } from './threshold';
import { raceOf } from './raceRecord';
import { stream } from './rng';
import type { GameState, RivalBank } from './state';
import { activeModel, modelQuality } from './underwriting';

const activeRivals = (state: GameState): RivalBank[] =>
  Object.values(state.rivals)
    .filter((r) => r.status === 'active' && r.model)
    .sort((a, b) => (a.id < b.id ? -1 : 1));

type Words = keyof typeof RACE_WORDS;

/** A line from a rival's leader, kept as the last thing they said. */
export function say(
  state: GameState,
  rival: RivalBank,
  about: Words,
  tokens: Record<string, string> = {},
): string {
  const race = raceOf(state, rival);
  const line = stream(state, 'race').pick([...RACE_WORDS[about][race.style]]);
  const all: Record<string, string> = {
    lab: state.meta.bankName,
    model: activeModel(state).name,
    theirs: rival.model?.name ?? '',
    ...tokens,
  };
  const text = line.replace(/\{(\w+)\}/g, (whole, key: string) => all[key] ?? whole);
  race.said = { week: state.clock.week, text };
  return text;
}

/** Tick step 7b, weekly: who leads the board, and what they have to say about it. */
export function runRace(state: GameState): void {
  settlePause(state);
  const top = leaderboard(state)[0];
  if (!top) return;
  const now = top.rivalId ?? 'you';
  const was = state.race.leader;
  state.race.leader = now;
  if (was === undefined || was === now || state.training.generation === 0) return;
  // You took it from somebody, or somebody took it from you; rivals swapping places is the paper's business.
  const rival = state.rivals[now === 'you' ? was : was === 'you' ? now : ''];
  if (!rival || rival.status !== 'active') return;
  const quote = say(state, rival, now === 'you' ? 'youLead' : 'tookLead');
  pushEvent(
    state,
    now === 'you' ? 'RACE_LEAD_TAKEN' : 'RACE_LEAD_LOST',
    { rivalId: rival.id, rival: rival.name, leader: rival.ceo, model: top.model, quote },
    2,
  );
}

/** Tick step 13, a quarter start, after the releases: the moves in between. */
export function raceQuarter(state: GameState): void {
  const rng = stream(state, 'race');
  for (const r of activeRivals(state)) {
    const race = raceOf(state, r);
    race.regard *= RACE.regardKeeps;
    if (rng.chance(race.risk * RACE.blowUp)) blowUp(state, r);
    else copyOpenWeights(state, r);
  }
  leak(state);
  ask(state);
}

function blowUp(state: GameState, r: RivalBank): void {
  const race = raceOf(state, r);
  const m = r.model!;
  if (atFront(state, m.quality)) moveWorldRisk(state, WORLD_RISK.blowUp);
  m.quality = Math.max(1, m.quality - RACE.blowUpQuality);
  race.risk = RACE.riskAfterBlowUp;
  setBackFinal(r);
  r.appRating = Math.max(1, r.appRating - 1) as RivalBank['appRating'];
  const quote = say(state, r, 'blowUp');
  pushEvent(
    state,
    'RIVAL_BLOWUP',
    { rivalId: r.id, rival: r.name, leader: r.ceo, model: m.name, quote },
    2,
  );
}

/** A rival builds on a better model whose weights you published, once per model. */
function copyOpenWeights(state: GameState, r: RivalBank): void {
  const race = raceOf(state, r);
  const rng = stream(state, 'race');
  const open = Object.values(state.underwriting.models)
    .filter((m) => m.openWeek !== undefined && !race.copied?.includes(m.id))
    .sort((a, b) => modelQuality(b) - modelQuality(a) || (a.id < b.id ? -1 : 1))[0];
  if (!open || modelQuality(open) <= r.model!.quality + RACE.copyGap) return;
  if (!rng.chance(RACE_STYLE_NUMBERS[race.style].copies)) return;
  race.copied = [...(race.copied ?? []), open.id];
  r.model!.quality = Math.max(r.model!.quality, modelQuality(open) - RACE.copyShort);
  // It copies what is hiding in the model too.
  race.risk = Math.max(race.risk, open.eval?.risk ?? 0);
  if (race.style === 'open') warm(state, r, RACE.openWeightsRegard);
  const quote = say(state, r, 'copied', { model: open.name });
  pushEvent(
    state,
    'RIVAL_COPIED',
    { rivalId: r.id, rival: r.name, leader: r.ceo, model: r.model!.name, yours: open.name, quote },
    2,
  );
}

/** A reckless or copycat lab may drop its own numbers into your launch and take the shine off it. */
function leak(state: GameState): void {
  const launch = state.underwriting.launch;
  if (!launch || state.clock.week - launch.week > RACE.leakWithinWeeks) return;
  const rng = stream(state, 'race');
  const loud = activeRivals(state).filter((r) =>
    (['reckless', 'copycat'] as RaceStyle[]).includes(raceOf(state, r).style),
  );
  if (loud.length === 0 || !rng.chance(RACE.leakChance)) return;
  const r = rng.pick(loud);
  launch.headroom *= RACE.leakKeeps;
  const quote = say(state, r, 'leak');
  pushEvent(
    state,
    'RIVAL_LEAK',
    {
      rivalId: r.id,
      rival: r.name,
      leader: r.ceo,
      yours: state.underwriting.models[launch.modelId]?.name ?? activeModel(state).name,
      quote,
    },
    2,
  );
}

/** Moves how a leader feels about you, within −1 to 1. */
export function warm(state: GameState, r: RivalBank, by: number): void {
  const race = raceOf(state, r);
  race.regard = clamp(race.regard + by, -1, 1);
}

/** You hired one of their researchers: they remember, more for a star. */
export function rememberPoach(state: GameState, r: RivalBank, name: string, stars: number): void {
  warm(state, r, RACE.poachRegard * stars);
  const quote = say(state, r, 'grudge', { name });
  if (raceOf(state, r).regard > RACE.grudgeFrom) return;
  pushEvent(state, 'RIVAL_GRUDGE', { rivalId: r.id, rival: r.name, leader: r.ceo, name, quote }, 2);
}

/** True while a research truce with this lab holds. */
export const inTruce = (state: GameState, rivalId: string): boolean =>
  (state.rivals[rivalId]?.race?.truceUntil ?? -1) > state.clock.week;

// ─── What they ask of you ─────────────────────────────────────────────────────

function ask(state: GameState): void {
  const A = RACE_ASKS;
  const week = state.clock.week;
  if (week < A.fromWeek || !state.departments.products || state.training.generation === 0) return;
  if (state.race.lastAsk !== undefined && week - state.race.lastAsk < A.everyWeeks) return;
  const rng = stream(state, 'race');
  if (!rng.chance(A.quarterly)) return;
  const kind = (style: RaceStyle) =>
    activeRivals(state).filter((r) => {
      const race = raceOf(state, r);
      return race.style === style && race.regard > RACE.grudgeFrom && !inTruce(state, r.id);
    });
  const careful = kind('careful');
  const open = kind('open');
  const pause = careful.length > 0 && (open.length === 0 || rng.chance(0.5));
  const from = pause ? careful : open;
  if (from.length === 0) return;
  const r = rng.pick(from);
  const type = pause ? 'RACE_PAUSE' : 'RACE_TRUCE';
  if (raiseIncident(state, type, 'company', 'company', { rivalId: r.id }))
    state.race.lastAsk = week;
}

/** When a pause ends, a lab that signed it and trained on may be found out. */
function settlePause(state: GameState): void {
  const race = state.race;
  if (race.pauseUntil === undefined || race.pauseUntil > state.clock.week) return;
  delete race.pauseUntil;
  if (!race.cheating) return;
  delete race.cheating;
  const A = RACE_ASKS;
  if (!stream(state, 'race').chance(A.caught)) return;
  moveWorldRisk(state, WORLD_RISK.cheat);
  addEffect(state, 'rating', 'company', -A.caughtOverall, A.caughtWeeks, 'overall');
  const cross = activeRivals(state).filter((r) => raceOf(state, r).style !== 'reckless');
  for (const r of cross) warm(state, r, A.caughtRegard);
  const r = cross[0];
  if (!r) return;
  const quote = say(state, r, 'caught');
  pushEvent(state, 'RACE_CAUGHT', { rivalId: r.id, rival: r.name, leader: r.ceo, quote }, 2);
}
