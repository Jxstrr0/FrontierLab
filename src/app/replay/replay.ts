// Running a scenario or a daily challenge (race update R6). A daily run is a
// separate lab: it saves to its own place every week and never touches the
// career slots, so the player's own lab is exactly as they left it.
import { CHAPTER_ORDER, TIP_IDS } from '../../data/lessons';
import { TUTORIAL } from '../../data/tutorial';
import { setSettings, setTutorialStep } from '../../sim/commands';
import { recordDaily, recordScenario } from '../../sim/daily';
import { saveDailyRaw } from '../../sim/save/dailyLogStore';
import { clearDailyRun, loadDailyRun, saveDailyRun } from '../../sim/save/dailyStore';
import { judgeScenario } from '../../sim/scenarioGoal';
import { newDailyGame, newScenario } from '../../sim/scenarios';
import type { ScenarioId } from '../../sim/scenarioTypes';
import type { GameState } from '../../sim/state';
import type { NewGameOptions } from '../../sim/newGame';
import { track } from '../analytics';
import { saveToSlot } from '../../sim/save/saveSlot';
import { latestSlot, loadPrefs } from '../saves';
import { reportSaveError } from '../saves/saveError';
import { loadLog } from './log';
import { modal, screen, setGame, toast } from '../store';

/** Career saves only: true for a throwaway daily run. */
export const isDaily = (s: GameState): boolean => s.scenario?.daily !== undefined;

function open(state: GameState): void {
  setGame(state);
  screen.value = 'game';
  // The goal first; the clock waits until it is closed.
  modal.value = { type: 'scenario' };
}

function prepare(state: GameState): void {
  setSettings(state, { sound: true, ...loadPrefs() });
  setTutorialStep(state, TUTORIAL.done);
}

export function startScenario(id: ScenarioId, opts: NewGameOptions): void {
  const state = newScenario({ ...opts, version: __APP_VERSION__ }, id);
  prepare(state);
  const first = latestSlot() === null;
  open(state);
  track('game_started', { how: 'scenario', first });
  void saveToSlot('auto', state).then((err) => err && reportSaveError(err));
}

export function startDaily(day: string): void {
  const state = newDailyGame(day, __APP_VERSION__);
  prepare(state);
  // Ten minutes, not an hour: results once a quarter, and no annual report.
  setSettings(state, { weeklyResults: 'quarterly', annualReport: false });
  // The guides belong to your own lab, not to a new one every day.
  state.flags.lessonsDone = [...CHAPTER_ORDER, ...TIP_IDS];
  open(state);
  track('game_started', { how: 'daily', first: latestSlot() === null });
  keepDaily(state);
}

export async function resumeDaily(): Promise<void> {
  const state = await loadDailyRun();
  if (state) {
    open(state);
    track('game_started', { how: 'daily', first: false });
    return;
  }
  const log = loadLog();
  delete log.run;
  saveDailyRaw(log);
  toast('That run could not be opened. You can start the day again.', 'bad');
}

/** Saves an unfinished daily run and notes how far it has got. */
export function keepDaily(state: GameState): Promise<unknown> {
  const sc = state.scenario;
  if (!sc?.daily || sc.result) return Promise.resolve();
  const run = { day: sc.daily, week: state.clock.week - sc.startWeek };
  return saveDailyRun(state).then((ok) => {
    if (!ok) return;
    const log = loadLog();
    // The run may have finished while this save was on its way.
    if (!sc.result) saveDailyRaw({ ...log, run });
  });
}

/** Saves the game in play to where it belongs. Resolves to an error message, or null. */
export async function saveCurrent(state: GameState): Promise<string | null> {
  if (!isDaily(state)) return saveToSlot('auto', state);
  await keepDaily(state);
  return null;
}

/** True when the last daily result filed was the one that counts (the result card says which). */
export let lastCounted = true;

/** After each week: files a goal settled this week and opens its card. True when it did. */
export function settleScenario(s: GameState): boolean {
  // An answer to an incident can end the lab between two weekly ticks.
  if (s.flags.gameOver) judgeScenario(s);
  const sc = s.scenario;
  if (!sc?.result || sc.result.week !== s.clock.week) return false;
  const log = loadLog();
  if (sc.daily) {
    lastCounted = recordDaily(log, sc.daily, sc.result);
    void clearDailyRun();
  } else recordScenario(log, sc.id, sc.result.medal);
  saveDailyRaw(log);
  // A career that went under still gets its front page.
  if (s.flags.gameOver && !sc.daily) return false;
  modal.value = { type: 'scenario' };
  return true;
}
