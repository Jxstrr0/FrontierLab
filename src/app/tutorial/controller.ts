// Runs the tutorial against the live game (SCREENS §27). Watches the game and
// the open panel and modal, and moves state.flags.tutorialStep on through the
// setTutorialStep command when the step machine (steps.ts) says the player did
// the thing. Side effects kept here: pausing the clock where a step needs
// reading (the start and the contract step), asking for a tutorial proposal
// request on the contract step (again after a lost bid), and opening the
// weekly results on "Open the doors" when the player has them switched off. The "seen" preference is written when the tutorial ends.
// Whenever Part 1 isn't running, Part 2's guides and tips take over
// (lessonController.ts).
import { effect, signal } from '@preact/signals';
import { TUTORIAL, TUTORIAL_TEXT, tutorialStepNumber } from '../../data/tutorial';
import * as cmd from '../../sim/commands';
import { pause, resume } from '../loop';
import { loadTutorialSeen, saveTutorialSeen } from '../saves';
import { act, bump, closePanel, modal, panel, peekGame, rev, sheet, toast } from '../store';
import { evaluateLessons, resetLessonView } from './lessonController';
import { observe } from './observe';
import {
  alreadyDone,
  enterStep,
  focusBranch,
  isActiveStep,
  isDone,
  needsApplication,
  nextStep,
  shouldOpenWeekly,
  updateMemo,
  type StepMemo,
} from './steps';

/** The current step's memo; null when no step is running. */
export const tutorialMemo = signal<StepMemo | null>(null);

/** The step that follows the first weekly results. */
const AFTER_WEEK = tutorialStepNumber('week') + 1;

let scheduled = false;
/**
 * Game day a tutorial proposal request last failed (no business left to ask),
 * so it isn't retried every frame. A request that worked is asked again as soon
 * as the bid on it is lost or declined, even with the clock paused.
 */
let failedDay = -1;

/** Starts watching the game; returns the stop function (GameScreen mounts it). */
export function watchTutorial(): () => void {
  tutorialMemo.value = null;
  failedDay = -1;
  const stop = effect(() => {
    void rev.value;
    void panel.value;
    void modal.value;
    void sheet.value;
    schedule();
  });
  return () => {
    stop();
    tutorialMemo.value = null;
    resetLessonView();
  };
}

/** Evaluates after the current update, so commands never run inside a signal effect. */
function schedule(): void {
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    evaluate();
  });
}

function evaluate(): void {
  const s = peekGame();
  const step = s?.flags.tutorialStep;
  if (!s || !isActiveStep(step)) {
    if (tutorialMemo.peek()) tutorialMemo.value = null;
    // The offer and the closing card wait for an answer before Part 2 starts.
    if (s && (step === undefined || step >= TUTORIAL.done)) evaluateLessons(s);
    else resetLessonView();
    return;
  }
  const obs = observe(s, panel.peek(), modal.peek());
  let memo = tutorialMemo.peek();
  if (!memo || memo.step !== step) {
    memo = enterStep(step, obs);
    tutorialMemo.value = memo;
    // Reading steps start paused; "Open the doors" is where the player starts the clock.
    // The office steps after it wait too, so results don't pop up mid-lesson.
    if (step === TUTORIAL.first || step === AFTER_WEEK || step === TUTORIAL.loan) pause();
    if (alreadyDone(memo, obs)) return goTo(nextStep(step));
  }
  memo = updateMemo(memo, obs);
  if (memo !== tutorialMemo.peek()) tutorialMemo.value = memo;
  if (isDone(memo, obs)) return goTo(nextStep(step));

  if (shouldOpenWeekly(memo, obs)) modal.value = { type: 'weekly', week: obs.week - 1 };
  if (needsApplication(memo, obs) && failedDay !== s.clock.day) {
    const branch = focusBranch(obs);
    if (branch && cmd.requestTutorialApplication(s, branch.id).ok) bump();
    else failedDay = s.clock.day;
  }
}

function goTo(step: number): void {
  act(cmd.setTutorialStep, step);
  if (step >= TUTORIAL.finale) saveTutorialSeen(true);
}

/** The step a new game starts on: first-timers go straight in, returning players are asked. */
export function initialTutorialStep(): number {
  return loadTutorialSeen() ? TUTORIAL.offer : TUTORIAL.first;
}

export function acceptTutorial(): void {
  goTo(TUTORIAL.first);
}

export function skipTutorial(): void {
  goTo(TUTORIAL.done);
  toast(TUTORIAL_TEXT.skipped);
}

/** Closes the finale card, or answers "No thanks" to the offer. */
export function finishTutorial(): void {
  const finale = peekGame()?.flags.tutorialStep === TUTORIAL.finale;
  goTo(TUTORIAL.done);
  // The contract step stopped the clock; "Let's go" means go,
  // so back to the map as well (an open panel holds the clock).
  if (!finale) return;
  closePanel();
  resume();
}

/** Settings → Replay tutorial: back to step 1 in the current game. */
export function replayTutorial(): void {
  tutorialMemo.value = null;
  goTo(TUTORIAL.first);
}
