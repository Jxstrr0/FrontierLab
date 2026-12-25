// What moves your lab along the race next, until its first model is out: a sales
// office in profit, then a head office with a Products floor, then a training
// run, then shipping what it made. In that order, because a young lab that pays
// for a floor and a run while its office still loses money runs out of cash.
// After the first model the final run's own checklist takes over. Pure.
import { modelToJudge } from './modelEval';
import { weeklyBurn } from './runway';
import type { GameState } from './state';

export type RaceStep = 'profit' | 'floor' | 'train' | 'wait' | 'ship';

export function raceNextStep(s: GameState): RaceStep | undefined {
  if (s.race.over || s.race.final) return undefined;
  const ready = modelToJudge(s);
  if (ready) return ready.eval?.job ? 'wait' : 'ship';
  if (s.training.generation > 0) return undefined;
  if (s.training.run) return 'wait';
  if (s.departments.products) return 'train';
  const settled = s.history.weekly.length > 0 && weeklyBurn(s) === 0;
  return settled ? 'floor' : 'profit';
}
