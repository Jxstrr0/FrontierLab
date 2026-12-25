// The lease screen's forecast (SCREENS §9): what new floors add to a week, and
// how long the cash would last with them.
import { describe, expect, it } from 'vitest';
import * as cmd from '../../src/sim/commands';
import { startingPayroll } from '../../src/sim/hq';
import { newGame } from '../../src/sim/newGame';
import { monthsAfter } from '../../src/sim/runway';

describe('what an office would cost', () => {
  it('counts the team and pay each new floor really starts with', () => {
    const s = newGame({ seed: 42, cityId: 'cal' });
    const listing = Object.values(s.world.officeListings).find((o) => o.cityId === 'cal')!;
    const guess = startingPayroll(s, ['products', 'finance'], listing.desksPerFloor);
    expect(cmd.leaseOffice(s, listing.id, ['products', 'finance']).ok).toBe(true);
    const real = [s.departments.products!, s.departments.finance!].reduce(
      (sum, d) => sum + (d.target * d.salary) / 52,
      0,
    );
    expect(guess).toBeGreaterThan(0);
    expect(guess).toBeCloseTo(real);
  });

  it('says how long the cash lasts, or nothing while the lab still turns a profit', () => {
    const s = newGame({ seed: 42, cityId: 'cal' });
    s.company.cash = 620_000;
    s.history.weekly.length = 0;
    s.history.weekly.push({ revenue: 10_000, netIncome: -2_000 } as never);
    // 520,000 left at 10,000 a week is 52 weeks: a year.
    expect(monthsAfter(s, 100_000, 8_000)).toBeCloseTo(12);
    s.history.weekly[0]!.netIncome = 9_000;
    expect(monthsAfter(s, 100_000, 8_000)).toBeNull();
  });
});
