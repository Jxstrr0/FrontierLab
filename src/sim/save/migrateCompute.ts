// Save migration 8 → 9 (stage C4a): the compute pool. Saves start in a normal
// chip market at an index of 1 with an empty history; the first weekly close
// fills in demand and running GPUs.
import { newComputeState, ownedGpus } from '../compute';
import type { GameState } from '../state';

export function migrateCompute(state: GameState): void {
  state.compute ??= newComputeState();
  // ownedGpus counts these too, and a save this old has none (they came at 18 and 27).
  state.powerDeals ??= {};
  state.projects ??= { done: [] };
  state.compute.ownedGpus = ownedGpus(state);
}
