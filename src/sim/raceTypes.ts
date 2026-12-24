// The race between the labs (race update R2 and on, SIMULATION §16.17): what
// each rival is like, how it feels about you, and the agreements in force.
import type { Week } from '../data/types';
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
}
