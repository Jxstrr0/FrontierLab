// The words for the figures that decide things (SIMULATION §10.7), so every screen that states a
// requirement names the same one. The sums are countedArr (src/sim/arr.ts) and countedQuarters
// (src/sim/valuation.ts).
import { ARR_MEDIAN_WEEKS } from '../config/balance';

export const ARR_COUNTS = `the lower of today’s ARR and its ${ARR_MEDIAN_WEEKS}-week median`;
export const JUMP_PROFIT = 'a short price jump’s extra sales don’t count';
export const JUMP_GROWTH =
  'Growth compares each quarter’s middle week of sales, so a short price jump doesn’t raise it.';
