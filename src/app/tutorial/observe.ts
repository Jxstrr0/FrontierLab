// Builds the tutorial's views of the game (TutorialObs for Part 1, LessonObs
// for Part 2) from the GameState and the open panel, modal and sheet. Pure:
// reads only, so tests can call it on a newGame().
import { RACE_SPECS } from '../../data/incidentsRace';
import { trainingEventOf } from '../../data/incidentsTraining';
import { basePrice, isOffered } from '../../sim/branch/pricing';
import { officeInCity } from '../../sim/branch/officeSize';
import { ipoChecklist } from '../../sim/equityOffers';
import type { DeptId, GameState, Manager } from '../../sim/state';
import { cityCoverage } from '../city/lotInfo';
import { weeklyBurn } from '../../sim/runway';
import { hqDepts } from '../hq/officeSelectors';
import type { ModalRoute, PanelRoute } from '../store';
import type { LessonObs } from './lessons';
import type { TutorialObs } from './steps';

export function observe(
  s: GameState,
  panel: PanelRoute | null,
  modal: ModalRoute | null,
): TutorialObs {
  const branches = Object.values(s.branches)
    .filter((b) => b.status !== 'closed')
    .map((b) => ({
      id: b.id,
      lotId: b.lotId,
      plus: basePrice(s, b, 'plus'),
      api: isOffered(b, 'api'),
      managerId: b.managerId,
      campaigns: Object.entries(b.campaigns)
        .map(([id, level]) => `${id}:${level}`)
        .sort()
        .join(','),
      marketingDelegated: b.delegation.marketing,
    }));
  const own = new Set(branches.map((b) => b.id));
  return {
    panelType: panel?.type ?? null,
    panelBranchId: panel?.type === 'branch' ? panel.branchId : undefined,
    modalType: modal?.type ?? null,
    running: s.clock.speed > 0,
    week: s.clock.week,
    branches,
    officeHere: !!officeInCity(s, s.world.currentCityId),
    fittingOut: Object.values(s.branches).some((b) => b.status === 'fitout'),
    loansBooked: s.underwriting.loansBooked,
    pendingApps: Object.values(s.dealDesk.rfps).filter(
      (r) => r.kind === 'new' && own.has(r.branchId),
    ).length,
  };
}

/**
 * The guide (DESIGN §5.20: the first office manager): your first office's
 * manager once hired, else the first candidate in this city's pool.
 */
export function guideOf(s: GameState): Manager | undefined {
  const withManager = Object.values(s.branches)
    .filter((b) => b.managerId && s.people.managers[b.managerId])
    .at(0);
  if (withManager?.managerId) return s.people.managers[withManager.managerId];
  return s.people.managerCandidates[s.world.currentCityId]?.[0];
}

/** Part 2's view (SCREENS §27.2). Mechanics behind a switched-off feature never start a guide. */
export function observeLessons(
  s: GameState,
  panel: PanelRoute | null,
  modal: ModalRoute | null,
  sheet: string | null,
): LessonObs {
  const open = Object.values(s.branches).filter((b) => b.status !== 'closed').length;
  const cover = cityCoverage(s, s.world.currentCityId);
  return {
    panelType: panel?.type ?? null,
    panelTab: panel?.type === 'branch' || panel?.type === 'investmentBank' ? panel.tab : undefined,
    hqDept: shownFloor(s, panel),
    modalType: modal?.type ?? null,
    week: s.clock.week,
    trainingOpen: s.incidents.active.some((i) => trainingEventOf(i.type)),
    rivalOpen: s.incidents.active.some((i) => i.type in RACE_SPECS),
    priceWarOpen: s.incidents.active.some((i) => i.type === 'PRICE_WAR'),
    sheetType: sheet,
    tutorialStep: s.flags.tutorialStep,
    guidesOn: s.settings.guides,
    lessonsDone: s.flags.lessonsDone,
    lesson: s.flags.lesson,
    hqRamp: open > 0 ? s.hq.ramp : 0,
    offices: Object.keys(s.offices).length,
    depts: Object.keys(s.departments) as DeptId[],
    execs: Object.values(s.executives.seats).filter(Boolean).length,
    tier: s.company.tier,
    ipoReady: ipoChecklist(s).every((r) => r.ok),
    listed: s.stock.status === 'public' || !!s.stock.ipo,
    cityCovered: cover.ours > 0 && cover.full,
    flights: s.world.travel.flights,
    personalCash: s.personal.cash,
    computeShort:
      s.compute.crunchWeeks > 0 || s.compute.outageWeeksLeft > 0 || s.compute.burstStigmaWeeks > 0,
    trainingStarted: !!s.training.run || s.training.generation > 0,
    raised: s.stock.placements.length > 0,
    runwayWeeks: runwayWeeks(s),
  };
}

/** The floor an open HQ panel shows (the route's, else the first tab), as HqPanel picks it. */
function shownFloor(s: GameState, panel: PanelRoute | null): DeptId | undefined {
  const hq =
    panel?.type === 'hq' ||
    (panel?.type === 'office' && !!s.world.officeListings[panel.listingId]?.officeId);
  if (!hq) return undefined;
  const depts = hqDepts(s);
  const want = panel?.type === 'hq' ? panel.dept : undefined;
  return want && depts.includes(want) ? want : depts[0];
}

/** Weeks of corporate cash at the current burn (null when the lab isn't losing money). */
function runwayWeeks(s: GameState): number | null {
  const burn = weeklyBurn(s);
  return burn > 0 ? Math.max(0, s.company.cash) / burn : null;
}
