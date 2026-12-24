// A scenario start (race update R6): which one the game opened on, its goal's
// deadline and how it came out. Absent in an ordinary game.

export const SCENARIO_IDS = ['recession', 'rescue', 'behind', 'open'] as const;
export type ScenarioId = (typeof SCENARIO_IDS)[number];

/** 3 gold, 2 silver, 1 bronze, 0 missed. */
export type Medal = 0 | 1 | 2 | 3;

/** What a goal is judged on: ARR, points clear of the best other lab, or your model's quality. */
export type ScenarioMeasure = 'arr' | 'lead' | 'quality';

export interface ScenarioResult {
  score: number;
  medal: Medal;
  week: number;
}

export interface ScenarioState {
  id: ScenarioId;
  startWeek: number;
  /** The week the goal is judged. */
  endWeek: number;
  /** The day of a daily challenge run, YYYY-MM-DD; absent in a career. */
  daily?: string;
  result?: ScenarioResult;
}
