// The world the race happens in (race update R3, SIMULATION §16.18): the three
// milestones that change it for everyone, and the world risk gauge pushed up by
// reckless launches, yours and theirs, and down by safety work and agreements.
import { RACE_MILESTONE_AT, RACE_MILESTONE_FX, WORLD_RISK as W } from '../config/balance';
import { RACE_MILESTONES, type RaceMilestoneId } from '../data/raceWorld';
import { pushEvent } from './events';
import { leaderboard } from './leaderboard';
import { clamp } from './math';
import type { GameState } from './state';

export type WorldRiskBand = 'calm' | 'tense' | 'high';

export const worldRisk = (state: GameState): number => state.race?.worldRisk ?? W.start;

export const worldRiskBand = (risk: number): WorldRiskBand =>
  risk < W.mid ? 'calm' : risk < W.high ? 'tense' : 'high';

export function moveWorldRisk(state: GameState, by: number): void {
  state.race.worldRisk = clamp(worldRisk(state) + by, 0, 1);
}

/** True for a model good enough to stand among the labs at the front, the ones the world watches. */
export function atFront(state: GameState, quality: number): boolean {
  const last = leaderboard(state)[W.front - 1];
  return !last || quality >= last.quality;
}

/** A model with `hidden` risk went live; at the front of the board that is everybody's business. */
export function launchRisk(state: GameState, quality: number, hidden: number, mine: boolean): void {
  if (!atFront(state, quality)) return;
  moveWorldRisk(state, W.launch * (hidden - W.neutral) * (mine ? W.mine : 1));
}

export const passed = (state: GameState, id: RaceMilestoneId): boolean =>
  state.race?.milestones?.[id] !== undefined;

/** Take-up after First Colleague: everybody wants a model. */
export const raceTakeup = (state: GameState): number =>
  passed(state, 'colleague') ? RACE_MILESTONE_FX.colleagueTakeup : 1;

/** How much higher every safety tier line sits: after The Long Exam, and in a dangerous world. */
export const raceTierLift = (state: GameState): number =>
  (passed(state, 'exam') ? RACE_MILESTONE_FX.examLift : 0) +
  (worldRisk(state) >= W.high ? W.highLift : 0);

/** Weekly: the gauge eases, and the front of the board may pass a milestone. */
export function runRaceWorld(state: GameState): void {
  const race = state.race;
  const before = worldRisk(state);
  moveWorldRisk(
    state,
    (W.rest - before) * W.ease + (state.company.tier === 'strong' ? W.strongTier : 0),
  );
  const top = leaderboard(state)[0];
  if (!top) return;
  for (const m of RACE_MILESTONES) {
    if (race.milestones?.[m.id] || top.quality < RACE_MILESTONE_AT[m.id]) continue;
    race.milestones = {
      ...race.milestones,
      [m.id]: { week: state.clock.week, by: top.rivalId ?? 'you' },
    };
    pushEvent(
      state,
      'RACE_MILESTONE',
      {
        id: m.id,
        name: m.name,
        lab: top.lab,
        model: top.model,
        yours: top.you,
        rivalId: top.rivalId ?? '',
      },
      2,
    );
    return; // One a week, so each gets its own front page.
  }
}
