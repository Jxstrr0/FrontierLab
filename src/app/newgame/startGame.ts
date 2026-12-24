// Starts a new game from wizard options: builds the state, applies the player's
// saved preferences and the tutorial, opens the game screen and writes the
// first autosave.
import { setSettings, setTutorialStep } from '../../sim/commands';
import { initialTutorialStep } from '../tutorial/controller';
import { newGame, type NewGameOptions } from '../../sim/newGame';
import { saveToSlot } from '../../sim/save/saveSlot';
import { latestSlot, loadPrefs } from '../saves';
import { screen, setGame } from '../store';
import { reportSaveError } from '../saves/saveError';
import { track } from '../analytics';

export function startGame(opts: Omit<NewGameOptions, 'version'>): void {
  const state = newGame({ ...opts, version: __APP_VERSION__ });
  // Preferences were checked when saved, but storage can be edited by hand.
  // The wizard's currency choice wins over the saved preference.
  // A new lab starts with sound on unless this phone has said otherwise (every
  // other Longlight game does); saved games keep the setting they have.
  setSettings(state, {
    sound: true,
    ...loadPrefs(),
    ...(opts.currency ? { currency: opts.currency } : {}),
  });
  // SCREENS §27: first-timers start the tutorial, returning players are asked.
  setTutorialStep(state, initialTutorialStep());
  // Before the first autosave: was there any save on this device before this game?
  const first = latestSlot() === null;
  setGame(state);
  screen.value = 'game';
  track('game_started', { how: 'new', first });
  void saveToSlot('auto', state).then((err) => err && reportSaveError(err));
}
