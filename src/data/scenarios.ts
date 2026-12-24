// Words for the scenario starts and the daily challenge (race update R6).
import type { Medal, ScenarioId, ScenarioMeasure } from '../sim/scenarioTypes';

export interface ScenarioText {
  name: string;
  /** What is different about the start, in one or two sentences. */
  blurb: string;
}

export const SCENARIOS: Record<ScenarioId, ScenarioText> = {
  recession: {
    name: 'Start in a recession',
    blurb:
      'Every country is in a slump that lasts at least two years, and investors only put in $1M.',
  },
  rescue: {
    name: 'Rescue a failing lab',
    blurb:
      'The last owner left one office, poor reviews, $350K in the bank and a $1.8M loan. It is losing money.',
  },
  behind: {
    name: 'Two years behind',
    blurb: 'Every other lab has a two-year head start on its model. Catch them.',
  },
  open: {
    name: 'Open weights only',
    blurb:
      'Every model you train goes public the day you launch it. You gain fame and lose some paid usage.',
  },
};

/** The goal as a sentence start; the medal lines give the numbers. */
export const GOAL_TEXT: Record<ScenarioMeasure, string> = {
  arr: 'Grow your annual revenue (ARR)',
  lead: 'Close the gap to the best other model',
  quality: 'Launch the best model you can',
};

export const MEDAL_NAME: Record<Medal, string> = {
  0: 'Missed',
  1: 'Bronze',
  2: 'Silver',
  3: 'Gold',
};

/** One square a medal in the shared week. */
export const MEDAL_SQUARE: Record<Medal, string> = { 0: '🟥', 1: '🟧', 2: '🟨', 3: '🟩' };
export const NOT_PLAYED_SQUARE = '⬜';

/** The daily lab is the same for everyone, name included. */
export const DAILY_LAB = { bankName: 'Daily Lab', monogram: 'DL', founderName: 'Founder' } as const;
