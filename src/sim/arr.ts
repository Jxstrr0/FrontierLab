// Annual recurring revenue (C3a, SIMULATION §10.7): the yearly value of every
// plan and usage book, the lab's headline growth number. Plan books hold seats
// × price × billing periods; usage books hold a year of usage at today's price;
// partnership mini-books hold their seats' ARR; enterprise contracts add their
// yearly value (C5b), and so do public tenders won (§11.7).
import { ARR_MEDIAN_WEEKS, ARR_SPIKE_WEEKS } from '../config/balance';
import { isRecurring } from '../data/products';
import { median } from './math';
import { productSpec } from './products';
import { officeContractArr } from './contracts';
import { officeTenderArr } from './tenders';
import type { Branch, GameState } from './state';

/** ARR of one office's plan and usage books and its enterprise contracts. */
export function branchArr(state: GameState, branch: Branch): number {
  let total = 0;
  for (const [pid, book] of Object.entries(branch.books)) {
    const spec = productSpec(state, pid);
    if (spec && isRecurring(spec)) total += book.balance;
  }
  return total + officeContractArr(state, branch.id) + officeTenderArr(state, branch.id);
}

/** ARR across every open or converting office plus partnership plans. */
export function companyArr(state: GameState): number {
  let total = 0;
  for (const b of Object.values(state.branches))
    if (b.status !== 'closed') total += branchArr(state, b);
  for (const p of Object.values(state.partnerships)) total += p.balance;
  return total;
}

/**
 * §10.7: the ARR that decides things (medals, share sales, the valuation, the IPO rule): the lower
 * of today's and the median of the last ARR_MEDIAN_WEEKS weekly closes, so a price held for a few
 * weeks counts for nothing. Weeks before the lab opened count as zero; a week an old save closed
 * without an ARR figure is left out.
 */
export function countedArr(state: GameState): number {
  const closes = state.history.weekly.slice(-ARR_MEDIAN_WEEKS);
  const figures = [
    ...new Array<number>(ARR_MEDIAN_WEEKS - closes.length).fill(0),
    ...closes.flatMap((w) => w.totals.arr ?? []),
  ];
  const today = companyArr(state);
  return figures.length > 0 ? Math.min(today, median(figures)) : today;
}

/** §19.4: the lower of today's ARR and what the lab closed before a jump of a week or two. */
export function arrBeforeJump(state: GameState): number {
  const today = companyArr(state);
  return Math.min(today, state.history.weekly.at(-1 - ARR_SPIKE_WEEKS)?.totals.arr ?? today);
}
