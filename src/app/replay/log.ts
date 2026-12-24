// The daily log and the small helpers the start screen needs (race update R6).
// Apart from replay.ts so the title's first download leaves the simulation out.
import { tidyLog, type DailyLog } from '../../sim/daily';
import { loadDailyRaw } from '../../sim/save/dailyStore';
import type { ScenarioMeasure } from '../../sim/scenarioTypes';
import { money } from '../format/format';

/** The phone's own calendar day. */
export function todayKey(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

export const loadLog = (): DailyLog => tidyLog(loadDailyRaw(), todayKey());

/** A goal's number, written out. */
export function scoreText(measure: ScenarioMeasure, score: number, sym = '$'): string {
  if (measure === 'arr') return money(score, sym);
  if (measure === 'quality') return score.toFixed(1);
  const gap = Math.abs(score).toFixed(1);
  if (gap === '0.0') return 'level';
  return `${gap} ${score > 0 ? 'ahead' : 'behind'}`;
}
