// The tutorial's step machine (SCREENS §27), pure so it can be unit-tested.
// Each step watches what the player actually does: entering a step records a
// baseline (office count, Plus prices, the API, managers, campaigns,
// contracts won) and the step is done when the game moves past it. Nothing
// advances on a timer. Steps are worked out by id (data/tutorial.ts
// TUTORIAL_ORDER), so reordering them never touches this file. guidance() says where the brass ring should go, as an ordered
// list of targets (closest to done first); the overlay rings the first one
// that is on screen.
import {
  TUTORIAL,
  TUTORIAL_STEPS,
  TUTORIAL_TEXT,
  tutorialStepId,
  type TutorialTarget,
} from '../../data/tutorial';

/** What the tutorial can see of the game and the UI (built by observe.ts). */
export interface TutorialObs {
  panelType: string | null;
  /** Branch shown in an open branch panel. */
  panelBranchId?: string;
  modalType: string | null;
  running: boolean;
  week: number;
  /** Your branches, oldest first. */
  branches: BranchObs[];
  /** You have an office in this city (one per city, so no other can be built here). */
  officeHere: boolean;
  /** An office is still being fitted out. */
  fittingOut: boolean;
  /** Contracts won so far (underwriting.loansBooked, the AI model's Internal History). */
  loansBooked: number;
  /** New Deal Desk proposal requests waiting at any of your offices. */
  pendingApps: number;
}

export interface BranchObs {
  id: string;
  lotId: string;
  plus: number;
  api: boolean;
  managerId?: string;
  /** Campaign levels as one comparable string, e.g. "mail:1,social:0". */
  campaigns: string;
  /** The manager runs marketing here, so the levels are locked. */
  marketingDelegated: boolean;
}

/** What a step remembers from when it began. */
export interface StepMemo {
  step: number;
  week: number;
  branchCount: number;
  plus: Record<string, number>;
  api: Record<string, boolean>;
  managers: Record<string, string | undefined>;
  loansBooked: number;
  campaigns: Record<string, string>;
  /** "Open the doors": the weekly results have been on screen. */
  sawWeekly: boolean;
  /** "Meet the lab": the Company summary has been open. */
  sawCompany: boolean;
}

export interface Target {
  key: TutorialTarget;
  line: string;
  /** For 'my-branch': which branch's pin. */
  lotId?: string;
}

export interface Guidance {
  title: string;
  targets: Target[];
  /** Line when no target is on screen. */
  idle: string;
}

export const isActiveStep = (step: number | undefined): step is number =>
  step !== undefined && step >= TUTORIAL.first && step <= TUTORIAL.last;

/** Steps that send you to a place on the map: every one but the clock's and the Company summary's. */
export const isMapStep = (step: number): boolean =>
  !['week', 'company'].includes(tutorialStepId(step) ?? 'week');

export function enterStep(step: number, obs: TutorialObs): StepMemo {
  const plus: Record<string, number> = {};
  const api: Record<string, boolean> = {};
  const managers: Record<string, string | undefined> = {};
  const campaigns: Record<string, string> = {};
  for (const b of obs.branches) {
    plus[b.id] = b.plus;
    api[b.id] = b.api;
    managers[b.id] = b.managerId;
    campaigns[b.id] = b.campaigns;
  }
  return {
    step,
    week: obs.week,
    branchCount: obs.branches.length,
    plus,
    api,
    managers,
    loansBooked: obs.loansBooked,
    campaigns,
    sawWeekly: false,
    sawCompany: false,
  };
}

/** Folds in what has happened since the last look (the weekly results or the Company summary showing up). */
export function updateMemo(memo: StepMemo, obs: TutorialObs): StepMemo {
  if (obs.modalType === 'weekly' && !memo.sawWeekly) return { ...memo, sawWeekly: true };
  if (tutorialStepId(memo.step) === 'company' && obs.panelType === 'company' && !memo.sawCompany) {
    return { ...memo, sawCompany: true };
  }
  return memo;
}

/**
 * Steps with nothing to do are skipped: this city already has your office (a
 * replayed tutorial), every branch already has a manager or the API, or every
 * manager runs the branch's marketing.
 */
export function alreadyDone(memo: StepMemo, obs: TutorialObs): boolean {
  if (obs.branches.length === 0) return false;
  const id = tutorialStepId(memo.step);
  if (id === 'storefront' || id === 'build') return obs.officeHere;
  if (id === 'week') return obs.officeHere && !obs.fittingOut;
  if (id === 'manager') return obs.branches.every((b) => b.managerId);
  if (id === 'api') return obs.branches.every((b) => b.api);
  if (id === 'campaign') return obs.branches.every((b) => b.marketingDelegated);
  return false;
}

/** Whether the player has done what the step asks since it began. */
export function isDone(memo: StepMemo, obs: TutorialObs): boolean {
  switch (tutorialStepId(memo.step)) {
    case 'storefront':
      return obs.panelType === 'storefront' || obs.panelType === 'build';
    case 'build':
      return obs.branches.length > memo.branchCount;
    case 'price':
      return obs.branches.some((b) => b.id in memo.plus && b.plus !== memo.plus[b.id]);
    case 'api':
      return obs.branches.some((b) => b.api && memo.api[b.id] === false);
    case 'manager':
      return obs.branches.some((b) => b.managerId && b.managerId !== memo.managers[b.id]);
    case 'campaign':
      return obs.branches.some(
        (b) => b.id in memo.campaigns && b.campaigns !== memo.campaigns[b.id],
      );
    case 'week':
      return memo.sawWeekly && obs.modalType !== 'weekly';
    case 'company':
      return memo.sawCompany && obs.panelType !== 'company';
    case 'contract':
      return obs.loansBooked > memo.loansBooked;
    default:
      return true;
  }
}

/** The step after `step`: the closing card follows the last step. */
export const nextStep = (step: number): number =>
  step >= TUTORIAL.last ? TUTORIAL.finale : step + 1;

/** The branch the steps point at: the one in the open panel, else your newest. */
export function focusBranch(obs: TutorialObs): BranchObs | undefined {
  return obs.branches.find((b) => b.id === obs.panelBranchId) ?? obs.branches.at(-1);
}

/** Where to put the ring, and what to say there. */
export function guidance(memo: StepMemo, obs: TutorialObs): Guidance {
  const id = tutorialStepId(memo.step);
  const text = id ? TUTORIAL_STEPS[id] : undefined;
  const title = text?.title ?? '';
  if (!text) return { title, targets: [], idle: '' };
  const week = id === 'week';
  const lotId = focusBranch(obs)?.lotId;
  const targets: Target[] = [];
  for (const [key, line] of Object.entries(text.lines) as [TutorialTarget, string][]) {
    // Once the clock runs, "Open the doors" only waits for the week (play is now pause).
    if (week && obs.running && (key === 'play' || key === 'panel-close')) continue;
    targets.push(key === 'my-branch' ? { key, line, lotId } : { key, line });
  }
  let idle = text.idle;
  if (week && !obs.running && obs.modalType !== 'weekly') {
    idle = text.lines.play ?? idle;
  }
  // Another modal is up (an incident, the board, or the weekly results mid-step).
  if (obs.modalType && !(week && obs.modalType === 'weekly')) {
    if (obs.modalType === 'weekly') {
      return {
        title,
        targets: [{ key: 'weekly-continue', line: TUTORIAL_TEXT.weeklyAside }],
        idle: TUTORIAL_TEXT.weeklyAside,
      };
    }
    return { title, targets: [], idle: TUTORIAL_TEXT.waitModal };
  }
  return { title, targets, idle };
}

/** The contract step needs a proposal request on the desk; true when the tutorial should ask for one. */
export function needsApplication(memo: StepMemo, obs: TutorialObs): boolean {
  return memo.step === TUTORIAL.loan && obs.pendingApps === 0 && obs.branches.length > 0;
}

/** "Open the doors" with weekly results switched off: the tutorial opens them itself once the week turns. */
export function shouldOpenWeekly(memo: StepMemo, obs: TutorialObs): boolean {
  return (
    tutorialStepId(memo.step) === 'week' &&
    !memo.sawWeekly &&
    obs.week > memo.week &&
    obs.modalType === null
  );
}
