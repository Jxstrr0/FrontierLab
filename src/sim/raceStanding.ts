// Where every lab stands on the way to the Threshold (race update R3): the race
// panel, the HUD's chip and the endings read this. Changes nothing.
import { RACE_STANDING as R, THRESHOLD, WEEKS_PER_YEAR } from '../config/balance';
import { THRESHOLD_ID } from '../data/frontierProjects';
import { clamp } from './math';
import { leaderboard } from './leaderboard';
import type { GameState } from './state';

export interface Racer {
  /** A rival id, or 'you'. */
  id: string;
  lab: string;
  model: string;
  quality: number;
  you: boolean;
  /** Position on the road, 0–1: the model gets you to finalFrom, the final run the rest. */
  share: number;
  /** On a final run now. */
  final: boolean;
  /** Weeks to the Threshold at the pace so far. */
  weeksToGo: number;
}

export interface Standing {
  racers: Racer[];
  /** Your place on the board, 1 is first. */
  place: number;
  /** Points ahead of the next lab when first, behind the first when not (never negative). */
  gap: number;
}

/** A model quality as a place on the road, before any final run. */
export const roadShare = (quality: number): number =>
  clamp((quality - R.roadFrom) / (THRESHOLD.rivalQuality - R.roadFrom), 0, 1) * R.finalFrom;

export function raceStanding(state: GameState): Standing {
  const from = state.race.from ?? { week: 0, quality: R.roadFrom };
  const years = Math.max(1, (state.clock.week - from.week) / WEEKS_PER_YEAR);
  const rows = leaderboard(state);
  const racers = rows.map((r): Racer => {
    const run = r.rivalId ? state.rivals[r.rivalId]?.race?.final : undefined;
    const mine = r.you && state.projects.active?.id === THRESHOLD_ID && state.projects.active;
    const done = run ? run.done / run.weeks : mine ? mine.weeksDone / mine.weeks : 0;
    const final = !!run || !!mine;
    const left = run ? run.weeks - run.done : mine ? mine.weeks - mine.weeksDone : R.finalWeeks;
    const goal = r.you ? THRESHOLD.quality : THRESHOLD.rivalQuality;
    const pace = Math.max(R.minPace, (r.quality - from.quality) / years);
    const climb = final ? 0 : (Math.max(0, goal - r.quality) / pace) * WEEKS_PER_YEAR;
    return {
      id: r.rivalId ?? 'you',
      lab: r.lab,
      model: r.model,
      quality: r.quality,
      you: r.you,
      share: final ? R.finalFrom + (1 - R.finalFrom) * done : roadShare(r.quality),
      final,
      weeksToGo: Math.round(climb + left),
    };
  });
  const place = racers.findIndex((r) => r.you) + 1;
  const mine = racers[place - 1]!;
  const gap =
    place === 1
      ? mine.quality - (racers[1]?.quality ?? mine.quality)
      : racers[0]!.quality - mine.quality;
  return { racers, place, gap: Math.max(0, gap) };
}
