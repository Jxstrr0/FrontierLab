// The ARR that decides things (SIMULATION §10.7): the lower of today's and its
// 13-week average, so one week at top prices can't carry medals, share sales,
// the valuation or the IPO rule.
import { describe, expect, it } from 'vitest';
import { STRATEGIES } from '../../scripts/strategies';
import { ARR_AVERAGE_WEEKS, IPO, MILESTONE_GOALS } from '../../src/config/balance';
import { FRONTIER_PROJECTS_BY_ID } from '../../src/data/frontierProjects';
import { investmentBanksIn } from '../../src/data/investmentBanks';
import { MILESTONES } from '../../src/data/milestones';
import { companyArr, countedArr } from '../../src/sim/arr';
import * as cmd from '../../src/sim/commands';
import { listPendingIpo } from '../../src/sim/equityIpo';
import { loanSpread } from '../../src/sim/corporateDebt';
import { advanceWeeks } from '../../src/sim/engine';
import { ipoChecklist, placementQuote } from '../../src/sim/equityOffers';
import { checkMilestones } from '../../src/sim/milestones';
import { newGame } from '../../src/sim/newGame';
import { allProducts } from '../../src/sim/products';
import { projectBlock } from '../../src/sim/projects';
import { scenarioStanding } from '../../src/sim/scenarioGoal';
import { newDailyGame } from '../../src/sim/scenarios';
import type { GameState } from '../../src/sim/state';
import { privateValuation } from '../../src/sim/valuation';
import { BANK, eligibleBank } from '../helpers/markets';
import { openScriptedBranch } from '../helpers/scenario';

/** One office, 40 weeks in. */
function lab(): GameState {
  const s = newGame({ seed: 42, cityId: 'cal' });
  openScriptedBranch(s, 'midtown');
  advanceWeeks(s, 40);
  return s;
}

/** Every price to its top through HQ price lists, then one week passes. */
function priceSpike(s: GameState): void {
  cmd.setApplyRatesToAll(s, true);
  for (const [country, sheet] of Object.entries(s.company.companyPrices))
    for (const p of allProducts(s))
      if (p.id in sheet!) cmd.setCompanyPrice(s, p.id, p.max, country as 'CA');
  advanceWeeks(s, 1);
}

/** Gives every weekly close so far (the last `weeks` of them) the ARR `arr`. */
function closedAt(s: GameState, arr: number, weeks = ARR_AVERAGE_WEEKS): void {
  for (const w of s.history.weekly.slice(-weeks)) w.totals.arr = arr;
}

/** Today's ARR made `arr`, by topping up one plan book. */
function setTodayArr(s: GameState, arr: number): void {
  const book = Object.values(s.branches)[0]!.books.api!;
  book.balance += arr - companyArr(s);
}

describe('counted ARR', () => {
  it("is the lower of today's and the 13-week average", () => {
    const s = lab();
    closedAt(s, companyArr(s) / 2);
    expect(countedArr(s)).toBeCloseTo(companyArr(s) / 2, 2);
    closedAt(s, companyArr(s) * 3);
    expect(countedArr(s)).toBe(companyArr(s));
  });

  it('counts weeks before the lab opened as nothing', () => {
    const s = newGame({ seed: 42, cityId: 'cal' });
    openScriptedBranch(s, 'midtown');
    advanceWeeks(s, 8);
    const closed = s.history.weekly.reduce((sum, w) => sum + w.totals.arr!, 0);
    expect(companyArr(s)).toBeGreaterThan(0);
    expect(countedArr(s)).toBeCloseTo(closed / ARR_AVERAGE_WEEKS, 2);
  });

  it('leaves out weeks an old save closed without an ARR figure', () => {
    const s = lab();
    const half = companyArr(s) / 2;
    closedAt(s, half);
    for (const w of s.history.weekly.slice(-ARR_AVERAGE_WEEKS, -3)) delete w.totals.arr;
    expect(countedArr(s)).toBeCloseTo(half, 2);
    for (const w of s.history.weekly) delete w.totals.arr;
    expect(countedArr(s)).toBe(companyArr(s));
  });

  it('barely moves for one week at top prices: nor do a share sale and the valuation', () => {
    const honest = newGame({ seed: 42, cityId: 'cal' });
    STRATEGIES.idle!.setup(honest);
    advanceWeeks(honest, 40);
    const spiked = structuredClone(honest);
    advanceWeeks(honest, 1);
    priceSpike(spiked);
    expect(companyArr(spiked)).toBeGreaterThan(companyArr(honest) * 2.5);
    const bank = investmentBanksIn('cal')[0]!;
    for (const figure of [
      countedArr,
      privateValuation,
      (s: GameState) => placementQuote(s, bank, 0.25).net,
    ])
      expect(figure(spiked) / figure(honest)).toBeLessThan(1.4);
  });
});

describe('what counted ARR decides', () => {
  it('the IPO rule, which says which figure counts', () => {
    const s = lab();
    setTodayArr(s, IPO.minArr * 2);
    closedAt(s, IPO.minArr / 2);
    const rule = () => ipoChecklist(s).find((r) => r.id === 'arr')!;
    expect(rule().ok).toBe(false);
    expect(rule().label).toContain('13-week average');
    closedAt(s, IPO.minArr);
    expect(rule().ok).toBe(true);
  });

  it('not the listing of an IPO already launched, unless today’s ARR is under the line too', () => {
    const s = eligibleBank();
    expect(cmd.launchIpo(s, BANK, 0.25).ok).toBe(true);
    closedAt(s, IPO.minArr / 2);
    const fallen = structuredClone(s);
    expect(listPendingIpo(s)).toBe(true);
    setTodayArr(fallen, IPO.minArr / 2);
    expect(listPendingIpo(fallen)).toBe(false);
  });

  it('a daily medal', () => {
    const s = newDailyGame('2026-12-24', 'test');
    openScriptedBranch(s, 'midtown');
    advanceWeeks(s, 20);
    const honest = scenarioStanding(s, s.scenario!);
    priceSpike(s);
    expect(scenarioStanding(s, s.scenario!).score).toBeLessThan(honest.score * 1.6);
    expect(scenarioStanding(s, s.scenario!).score).toBe(Math.round(countedArr(s)));
  });

  it('the billion milestone and a frontier project, and a milestone already earned stays', () => {
    const s = lab();
    const lodestar = FRONTIER_PROJECTS_BY_ID.lodestar!;
    const goal = MILESTONE_GOALS.arr;
    setTodayArr(s, goal * 2);
    closedAt(s, lodestar.minArr / 2);
    expect(projectBlock(s, lodestar)).toBe('ARR too low.');
    const refused = cmd.startProject(s, lodestar.id);
    expect(refused.ok ? '' : refused.reason).toContain('13-week average');
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBeUndefined();
    closedAt(s, goal);
    expect(projectBlock(s, lodestar)).toBeUndefined();
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBe(s.clock.week);
    closedAt(s, 0);
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBe(s.clock.week);
    expect(MILESTONES.find((m) => m.id === 'deposits_1b')!.goal).toContain('13-week average');
  });

  it("a lender's rate", () => {
    const s = lab();
    s.company.cash = 0;
    setTodayArr(s, 100_000_000);
    closedAt(s, 100_000_000);
    const steady = loanSpread(s);
    closedAt(s, 1_000_000);
    expect(loanSpread(s)).toBeGreaterThan(steady);
  });
});
