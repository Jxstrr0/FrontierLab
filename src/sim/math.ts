// Small numeric helpers shared by the simulation (SIMULATION §1).
import { WEEKS_PER_YEAR } from '../config/balance';
import type { Rng } from './rng';

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

/** Exponential moving step: x + k × (target − x). */
export const ema = (x: number, target: number, k: number) => x + k * (target - x);

/** Multiplicative noise: ×(1 + U(−spread, spread)). */
export const noise = (rng: Rng, spread: number) => 1 + rng.range(-spread, spread);

export const sum = (xs: Iterable<number>) => {
  let total = 0;
  for (const x of xs) total += x;
  return total;
};

/** The middle value (the mean of the middle two when there is an even number); 0 for none. */
export function median(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

/** Rounds to the nearest multiple of `step`, avoiding float dust. */
export const roundToStep = (x: number, step: number) =>
  Math.round(Math.round(x / step) * step * 1e8) / 1e8;

/** Weekly accrual of an annual amount. */
export const weekly = (annual: number) => annual / WEEKS_PER_YEAR;
