// Training runs and what they leave behind (SIMULATION §16.12, race update R1):
// the plan a run is bet on, its live loss curve, the choices made on the way,
// and the evaluation of the model that comes out.
import type { Id, Money, Pentagon, Week } from '../data/types';
import type { TrainingBet } from '../data/trainingBets';

/** A choice made during a run, kept for the curve's markers and the run's story. */
export interface TrainingBeat {
  /** Event id (data/trainingEvents.ts). */
  event: string;
  /** Point on the curve it happened at. */
  at: number;
  /** Option id, once decided. */
  option?: string;
  /** How a gamble went. */
  won?: boolean;
}

/** A training run on the Products floor. */
export interface TrainingRun {
  id: Id;
  name: string;
  /** The radar axis given extra weight (RADAR index 0–4). */
  focus: number;
  /** Nominal weeks; one of DEV_TERMS at the start, moved by choices since. */
  weeks: number;
  weeklyBudget: Money;
  spent: Money;
  /** Progress in nominal weeks; done at `weeks`. */
  progress: number;
  /** Star odds [1★..5★] as they stand now. */
  odds: number[];
  startWeek: Week;
  /** The plan it was started on. Runs from before schema 41 carry on without one. */
  bet?: TrainingBet;
  /** Score behind the odds (§16.6 scale): fixed at the start, moved by choices. */
  score?: number;
  /** Where in the odds this run will land, 0–1. Never shown; the curve leaks it. */
  luck?: number;
  /** Training loss, one point a week, 1 = untrained. */
  curve?: number[];
  /** What is left of a spike on the curve; fades week by week. */
  bump?: number;
  /** Extra lift on single axes from choices. */
  axis?: Pentagon;
  /** Extra share of the star lift from choices. */
  liftBonus?: number;
  /** Hidden risk built up so far, 0–1. */
  risk?: number;
  /** Progress points at which something still happens, soonest first. */
  slots?: number[];
  beats?: TrainingBeat[];
  /** An event a choice has lined up for the next slot. */
  next?: string;
}

/** What the lab knows, and doesn't, about a model it trained. */
export interface ModelEval {
  stars: number;
  /** What the run cost; tests and fixes are priced from it. */
  spent: Money;
  /** Hidden risk, 0–1. Only shown once `known`. */
  risk: number;
  known?: boolean;
  fixed?: boolean;
  /** Tests or a fix under way; the model can't launch meanwhile. */
  job?: { kind: 'test' | 'fix'; weeksLeft: number };
  /** Set aside: no longer waiting for a decision. */
  shelved?: boolean;
  /** The plan and the choices behind it, for the evaluation card. */
  bet?: TrainingBet;
  beats?: TrainingBeat[];
}

export interface TrainingState {
  run?: TrainingRun;
  /** Models trained so far. */
  generation: number;
  /** The best rival model's quality when the game began; the frontier rises from here (C6b). */
  frontierBase: number;
  /** Events seen lately, newest last, so runs in a row don't repeat themselves. */
  seen?: string[];
}
