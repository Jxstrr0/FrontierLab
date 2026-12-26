// The words for the ARR that decides things (SIMULATION §10.7), so every screen that states a
// requirement names the same figure. The sum itself is countedArr in src/sim/arr.ts.
import { ARR_AVERAGE_WEEKS } from '../config/balance';

export const ARR_COUNTS = `the lower of today’s ARR and its ${ARR_AVERAGE_WEEKS}-week average`;
