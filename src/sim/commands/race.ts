// The race's own commands (race update R5): the ending's front page has been
// read, so it won't open by itself again.
import type { GameState } from '../state';
import { ok, type CommandResult } from './result';

export function noteEnding(state: GameState): CommandResult {
  state.race.shown = true;
  return ok();
}
