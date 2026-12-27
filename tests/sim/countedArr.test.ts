// The figures that decide things (SIMULATION §10.7): counted ARR is the lower of
// today's and its 13-week median, and growth and profit take what prices earned
// at each quarter's middle week. So a week or two at top prices counts for
// nothing in medals, share sales, the valuation or the IPO rule.
import { describe, expect, it } from 'vitest';
import { STRATEGIES } from '../../scripts/strategies';
import { ARR_MEDIAN_WEEKS, DAILY, IPO, MILESTONE_GOALS } from '../../src/config/balance';
import { FRONTIER_PROJECTS_BY_ID } from '../../src/data/frontierProjects';
import { investmentBanksIn } from '../../src/data/investmentBanks';
import { MILESTONES } from '../../src/data/milestones';
import { companyArr, countedArr } from '../../src/sim/arr';
import * as cmd from '../../src/sim/commands';
import { tidyLog } from '../../src/sim/daily';
import { listPendingIpo } from '../../src/sim/equityIpo';
import { loanSpread } from '../../src/sim/corporateDebt';
import { advanceWeeks } from '../../src/sim/engine';
import { ipoChecklist, ipoQuote, placementQuote } from '../../src/sim/equityOffers';
import { ownEarningsShock } from '../../src/sim/equityPrice';
import { median } from '../../src/sim/math';
import { checkMilestones } from '../../src/sim/milestones';
import { newGame } from '../../src/sim/newGame';
import { allProducts } from '../../src/sim/products';
import { projectBlock } from '../../src/sim/projects';
import { scenarioStanding } from '../../src/sim/scenarioGoal';
import { newDailyGame } from '../../src/sim/scenarios';
import { SCENARIO_IDS } from '../../src/sim/scenarioTypes';
import type { GameState } from '../../src/sim/state';
import { closeWeek } from '../../src/sim/statements';
import { countedQuarters, privateValuation, revenueMultiple } from '../../src/sim/valuation';
import { BANK, eligibleBank, publicBank } from '../helpers/markets';
import { openScriptedBranch } from '../helpers/scenario';

/** One office, 40 weeks in. */
function lab(): GameState {
  const s = newGame({ seed: 42, cityId: 'cal' });
  openScriptedBranch(s, 'midtown');
  advanceWeeks(s, 40);
  return s;
}

/**
 * Plays `plan` a week a letter: `!` with every price at its top through HQ price
 * lists, `.` at the usual ones.
 */
function play(state: GameState, plan: string): GameState {
  const s = structuredClone(state);
  cmd.setApplyRatesToAll(s, true);
  const usual = structuredClone(s.company.companyPrices);
  for (const week of plan) {
    for (const [country, sheet] of Object.entries(usual))
      for (const p of allProducts(s))
        if (p.id in sheet!)
          cmd.setCompanyPrice(s, p.id, week === '!' ? p.max : sheet![p.id]!, country as 'CA');
    advanceWeeks(s, 1);
  }
  return s;
}

/** An idle one-office lab after `weeks`. */
function idleLab(weeks: number, seed = 42): GameState {
  const s = newGame({ seed, cityId: 'cal' });
  STRATEGIES.idle!.setup(s);
  advanceWeeks(s, weeks);
  return s;
}

/** Gives every weekly close so far (the last `weeks` of them) the ARR `arr`. */
function closedAt(s: GameState, arr: number, weeks = ARR_MEDIAN_WEEKS): void {
  for (const w of s.history.weekly.slice(-weeks)) w.totals.arr = arr;
}

/** Today's ARR made `arr`, by topping up one plan book. */
function setTodayArr(s: GameState, arr: number): void {
  const book = Object.values(s.branches)[0]!.books.api!;
  book.balance += arr - companyArr(s);
}

describe('counted ARR', () => {
  it("is the lower of today's and the 13-week median", () => {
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
    const closes = [0, 0, 0, 0, 0, ...s.history.weekly.map((w) => w.totals.arr!)];
    expect(companyArr(s)).toBeGreaterThan(0);
    expect(countedArr(s)).toBe(median(closes));
    expect(countedArr(s)).toBeLessThan(companyArr(s) / 2);
  });

  it('leaves out weeks an old save closed without an ARR figure', () => {
    const s = lab();
    const half = companyArr(s) / 2;
    closedAt(s, half);
    for (const w of s.history.weekly.slice(-ARR_MEDIAN_WEEKS, -3)) delete w.totals.arr;
    expect(countedArr(s)).toBeCloseTo(half, 2);
    for (const w of s.history.weekly) delete w.totals.arr;
    expect(countedArr(s)).toBe(companyArr(s));
  });

  // Plans end today: the jump is the latest week or two, one a week ago, or two apart.
  it.each(['!', '!!', '!!.', '!!.......!!'])(
    'does not move for a price jump (%s): nor do share sales and the valuation',
    (plan) => {
      const start = idleLab(40);
      const honest = play(start, '.'.repeat(plan.length));
      const jumped = play(start, plan);
      if (plan.endsWith('!')) expect(companyArr(jumped)).toBeGreaterThan(companyArr(honest) * 2.5);
      const bank = investmentBanksIn('cal')[0]!;
      for (const figure of [
        countedArr,
        privateValuation,
        (s: GameState) => placementQuote(s, bank, 0.25).net,
        (s: GameState) => ipoQuote(s, bank, 0.25).net,
      ])
        expect(figure(jumped) / figure(honest)).toBeCloseTo(1, 1);
    },
  );

  it('does not let a price jump lift the growth multiple', () => {
    // A lab that has stopped growing, a week short of a quarter's close.
    const start = idleLab(155);
    const honest = play(start, '..');
    expect(honest.history.quarterly.length).toBe(start.history.quarterly.length + 1);
    const jumped = play(start, '!!');
    expect(jumped.history.quarterly.at(-1)!.revenue).toBeGreaterThan(
      honest.history.quarterly.at(-1)!.revenue * 1.1,
    );
    expect(revenueMultiple(jumped) / revenueMultiple(honest)).toBeCloseTo(1, 1);
  });
});

/**
 * Four quarters on record, a week's sales and costs at a time: each quarter
 * takes `costs` a week, and sells 100 a week except as `sales` says.
 */
function booked(costs: number, sales: (quarter: number, week: number) => number): GameState {
  const s = publicBank();
  const blank = closeWeek(structuredClone(s));
  s.history.weekly = [];
  s.history.quarterly = [0, 1, 2, 3].map((i) => {
    let revenue = 0;
    for (let w = 0; w < 13; w++) {
      const week = structuredClone(blank);
      week.week = i * 13 + w;
      week.pnl = { ...week.pnl, accountFees: sales(i, w), tax: 0 };
      week.revenue = sales(i, w);
      revenue += week.revenue;
      s.history.weekly.push(week);
    }
    const netIncome = revenue - costs * 13;
    return { endWeek: i * 13 + 12, year: 2027, q: (i + 1) as 1, revenue, netIncome, eps: 0 };
  });
  return s;
}

describe('a price jump and profit', () => {
  const jumpInTheLast = (quarter: number, week: number) => (quarter === 3 && week > 10 ? 500 : 100);

  it('turns no losing quarter into a profitable one', () => {
    const s = booked(110, jumpInTheLast);
    expect(s.history.quarterly.at(-1)!.netIncome).toBeGreaterThan(0);
    expect(countedQuarters(s, 1)[0]!.netIncome).toBe(-130);
    const rule = ipoChecklist(s).find((r) => r.id === 'profitable')!;
    expect(rule.ok).toBe(false);
    expect(rule.label).toContain('price jump');
  });

  it('counts an honest quarter as booked', () => {
    const s = booked(50, (quarter, week) => 100 + quarter * 13 + week);
    expect(countedQuarters(s, 4).map((q) => [q.revenue, q.netIncome])).toEqual(
      s.history.quarterly.map((q) => [q.revenue, q.netIncome]),
    );
  });

  it('counts a first quarter that opened late by its selling weeks, not as nothing', () => {
    // No sales for 8 of the first 13 weeks, then 100 a week, with one jump.
    const s = booked(0, (quarter, week) => {
      if (quarter === 0 && week < 8) return 0;
      return quarter === 0 && week === 12 ? 500 : 100;
    });
    expect(s.history.quarterly[0]!.revenue).toBe(900);
    expect(countedQuarters(s, 4).map((q) => q.revenue)).toEqual([500, 1300, 1300, 1300]);
  });

  it('moves a listed share price no more than the quarter without it', () => {
    const honest = booked(50, () => 100);
    const jumped = booked(50, jumpInTheLast);
    ownEarningsShock(honest);
    ownEarningsShock(jumped);
    expect(jumped.stock.sentiment).toBeCloseTo(honest.stock.sentiment, 6);
  });
});

describe('what counted ARR decides', () => {
  it('the IPO rule, which says which figure counts', () => {
    const s = lab();
    setTodayArr(s, IPO.minArr * 2);
    closedAt(s, IPO.minArr / 2);
    const rule = () => ipoChecklist(s).find((r) => r.id === 'arr')!;
    expect(rule().ok).toBe(false);
    expect(rule().label).toContain('13-week median');
    closedAt(s, IPO.minArr);
    expect(rule().ok).toBe(true);
  });

  it('no less than before for an honest lab: a steady grower meets the IPO rule by $100M today', () => {
    const s = lab();
    const today = 100_000_000;
    setTodayArr(s, today);
    // Growing 2.5% a week, as the scripted labs do on their way to a listing.
    s.history.weekly
      .slice(-ARR_MEDIAN_WEEKS)
      .reverse()
      .forEach((w, i) => (w.totals.arr = today / 1.025 ** i));
    expect(ipoChecklist(s).find((r) => r.id === 'arr')!.ok).toBe(true);
    // A private share sells for about what it did on today's ARR, at the 0.8 of then, and no more.
    const then = (today * revenueMultiple(s) * 0.8) / s.company.sharesOutstanding;
    expect(privateValuation(s) / then).toBeGreaterThan(0.95);
    expect(privateValuation(s) / then).toBeLessThanOrEqual(1);
  });

  it('not the listing of an IPO already launched, when the lab was over the line all along', () => {
    const s = eligibleBank();
    expect(cmd.launchIpo(s, BANK, 0.25).ok).toBe(true);
    closedAt(s, IPO.minArr / 2);
    closedAt(s, companyArr(s), 4);
    expect(countedArr(s)).toBeLessThan(IPO.minArr);
    expect(listPendingIpo(s)).toBe(true);
  });

  it('nor keeps alive, at listing, an IPO whose ARR only a price jump puts over the line', () => {
    const s = eligibleBank();
    expect(cmd.launchIpo(s, BANK, 0.25).ok).toBe(true);
    closedAt(s, IPO.minArr / 2);
    closedAt(s, IPO.minArr * 2, 2);
    expect(companyArr(s)).toBeGreaterThan(IPO.minArr);
    expect(listPendingIpo(s)).toBe(false);
  });

  it('a daily medal', () => {
    const s = newDailyGame('2026-12-24', 'test');
    openScriptedBranch(s, 'midtown');
    advanceWeeks(s, 20);
    const [honest, jumped] = ['..', '!!'].map((plan) => {
      const t = play(s, plan);
      return scenarioStanding(t, t.scenario!);
    });
    expect(jumped!.score / honest!.score).toBeCloseTo(1, 1);
  });

  it('daily medals, on lines about 15% under the old ones; a day already filed keeps its medal', () => {
    const before = {
      recession: [8.5e6, 15e6, 30e6],
      rescue: [4e6, 5e6, 8e6],
      behind: [9e6, 40e6, 90e6],
      open: [9e6, 40e6, 90e6],
    };
    for (const id of SCENARIO_IDS)
      DAILY.medals[id].forEach((line, i) => expect(line / before[id][i]!).toBeCloseTo(0.85, 1));
    const stored = { days: { '2026-12-24': { score: 8e6, medal: 0 } } };
    expect(tidyLog(stored, '2026-12-26').days['2026-12-24']).toEqual(stored.days['2026-12-24']);
  });

  it('the billion milestone and a frontier project, and a milestone already earned stays', () => {
    const s = lab();
    const lodestar = FRONTIER_PROJECTS_BY_ID.lodestar!;
    const goal = MILESTONE_GOALS.arr;
    setTodayArr(s, goal * 2);
    closedAt(s, lodestar.minArr / 2);
    expect(projectBlock(s, lodestar)).toBe('ARR too low.');
    const refused = cmd.startProject(s, lodestar.id);
    expect(refused.ok ? '' : refused.reason).toContain('13-week median');
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBeUndefined();
    closedAt(s, goal);
    expect(projectBlock(s, lodestar)).toBeUndefined();
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBe(s.clock.week);
    closedAt(s, 0);
    checkMilestones(s, true);
    expect(s.milestones.deposits_1b).toBe(s.clock.week);
    expect(MILESTONES.find((m) => m.id === 'deposits_1b')!.goal).toContain('13-week median');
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
