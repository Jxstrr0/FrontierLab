// A rival's race record (race update R2): its style, drawn once from the ones
// its strategy leans to, and its feelings about you. Made the first time anyone
// asks, so labs from older saves and labs founded later all get one.
import { RACE_STYLE_NUMBERS } from '../config/balance';
import { STYLE_ODDS, STYLE_ORDER } from '../data/raceStyles';
import type { RivalRace } from './raceTypes';
import { stream } from './rng';
import type { GameState, RivalBank } from './state';

export function raceOf(state: GameState, rival: RivalBank): RivalRace {
  if (!rival.race) {
    const odds = STYLE_ODDS[rival.strategy];
    const style = stream(state, 'race').pickWeighted(
      STYLE_ORDER.map((item, i) => ({ item, weight: odds[i]! })),
    );
    rival.race = { style, risk: RACE_STYLE_NUMBERS[style].risk, regard: 0 };
  }
  return rival.race;
}

/** Every rival's record, in a fixed order (new games and the 41 → 42 migration). */
export function seedRace(state: GameState): void {
  state.race ??= {};
  const best = Math.max(0, ...Object.values(state.rivals).map((r) => r.model?.quality ?? 0));
  state.race.from ??= { week: state.clock.week, quality: best };
  for (const r of Object.values(state.rivals).sort((a, b) => (a.id < b.id ? -1 : 1)))
    raceOf(state, r);
}

/** Labs that signed a pause hold their releases while it lasts; a reckless one never signs. */
export const waitsOutPause = (state: GameState, race: RivalRace): boolean =>
  (state.race.pauseUntil ?? -1) >= state.clock.week && race.style !== 'reckless';
