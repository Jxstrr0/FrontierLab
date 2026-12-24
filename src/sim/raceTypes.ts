// The race between the labs (race update R2 and on, SIMULATION §16.17): what
// each rival is like, how it feels about you, and the agreements in force.
import type { Week } from '../data/types';
import type { FinalMode, RaceMilestoneId } from '../data/raceWorld';
import type { RaceStyle } from '../data/raceStyles';

export interface RivalRace {
  style: RaceStyle;
  /** Hidden risk in its current model, 0–1. */
  risk: number;
  /** How its leader feels about you: −1 a feud, 1 a friend. Drifts back to 0. */
  regard: number;
  /** The last thing its leader said about the race, for the leaderboard. */
  said?: { week: Week; text: string };
  /** A research truce with you holds until this week. */
  truceUntil?: Week;
  /** Your open-weights models it has already built on. */
  copied?: string[];
  /** Its own run at the Threshold, once it starts. */
  final?: { startWeek: Week; weeks: number; done: number };
}

export interface RaceState {
  /** Labs that agreed to stop training, you included, wait until this week. */
  pauseUntil?: Week;
  /** Set when you signed the pause but kept training. */
  cheating?: true;
  /** The week a rival last brought you something to decide. */
  lastAsk?: Week;
  /** Who led the board at the last check: a rival id, or 'you'. */
  leader?: string;
  /** Where the field stood when the race began, for its pace (RIVAL_MODEL.perYear). */
  from?: { week: Week; quality: number };
  /** Milestones passed: when, and by whom (a rival id or 'you'). */
  milestones?: Partial<Record<RaceMilestoneId, { week: Week; by: string }>>;
  /** World risk, 0–1 (WORLD_RISK). */
  worldRisk?: number;
  /** Your run at the Threshold, beside its frontier project. */
  final?: FinalRun;
  /** Falling behind (R4): when the warning went out, weeks spent far behind, and the buyout offers. */
  warned?: Week;
  behindWeeks?: number;
  offeredWeek?: Week;
  refused?: number;
  /** Set once somebody crosses. */
  over?: RaceResult;
  /** Weeks in a row with world risk at the top of the gauge (R5). */
  redWeeks?: number;
  /** The ending's front page has been shown (R5). */
  shown?: boolean;
}

export interface FinalRun {
  mode: FinalMode;
  /** Hidden risk so far, 0–1. */
  risk: number;
  /** Questions answered so far. */
  asked: number;
  /** The lab sharing it, in 'shared' mode. */
  partner?: string;
}

export interface RaceResult {
  /** A rival id, 'you', or 'nobody' when governments stopped it. */
  by: string;
  week: Week;
  /** Yours only: how you ran it, and what was hiding when you crossed. */
  mode?: FinalMode;
  partner?: string;
  risk?: number;
  world: number;
  /** Crossed with little hidden risk in a calm enough world. */
  safe: boolean;
}
