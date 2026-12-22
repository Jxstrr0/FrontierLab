// Big moments (SCREENS §21c, src/app/moments/pick.ts): which of a week's news
// gets the stamped card, and that it never touches the game.
import { describe, expect, it } from 'vitest';
import { pickMoment, type WeekNews } from '../../src/app/moments/pick';
import { beat } from '../../src/app/store';
import { showMoment } from '../../src/app/moments/moments';
import { MILESTONES } from '../../src/data/milestones';
import { GRAND_MILESTONES, QUIET_MILESTONES } from '../../src/data/moments';
import { newGame } from '../../src/sim/newGame';
import { serialize } from '../../src/sim/save/serialize';

const game = () => newGame({ seed: 7, cityId: 'cal', version: 'test' });
const news = (type: string, payload: Record<string, unknown> = {}, text = 'x'): WeekNews => ({
  event: { type, payload, week: 1, day: 7, weight: 1 } as unknown as WeekNews['event'],
  text,
});

describe('pickMoment', () => {
  it('leaves an ordinary week alone', () => {
    expect(pickMoment(game(), [])).toBeUndefined();
    expect(pickMoment(game(), [news('CB_DECISION')])).toBeUndefined();
  });

  it('picks trouble over a milestone, and a milestone over a good result', () => {
    const s = game();
    const office = news('MILESTONE', { id: 'first_branch' });
    const tender = news('TENDER_WON');
    expect(pickMoment(s, [tender, office])?.title).toBe('First sales office');
    expect(pickMoment(s, [office, news('MILESTONE', { id: 'ipo' })])?.stamp).toBe('Open');
    const deal = news('ACQUISITION_CLOSED');
    expect(pickMoment(s, [deal, news('COMPUTE_OUTAGE')])?.tone).toBe('bad');
    expect(pickMoment(s, [tender])?.event).toBe(tender.event);
  });

  it('puts the end of the lab and the first week in the red above everything', () => {
    const s = game();
    s.company.negativeCashWeeks = 1;
    expect(pickMoment(s, [news('MILESTONE', { id: 'ipo' })])?.stamp).toBe('In the red');
    s.flags.gameOver = 'insolvency';
    expect(pickMoment(s, [])?.tone).toBe('over');
  });

  it('does not repeat the contract stamp, and names the lab in a line', () => {
    const s = game();
    expect(pickMoment(s, [news('MILESTONE', { id: 'first_loan' })])).toBeUndefined();
    expect(pickMoment(s, [news('MILESTONE', { id: 'ipo' })])?.line).toContain(s.meta.bankName);
  });

  it('only names milestones the game has, and never changes the game', () => {
    const ids = new Set(MILESTONES.map((m) => m.id));
    for (const id of [...GRAND_MILESTONES, ...QUIET_MILESTONES]) expect(ids.has(id)).toBe(true);
    const s = game();
    const before = serialize(s);
    pickMoment(s, [news('MILESTONE', { id: 'ipo' }), news('BANK_RUN')]);
    expect(serialize(s)).toBe(before);
  });

  it('never holds the clock when no card can show', () => {
    expect(showMoment({ tone: 'good', stamp: 'a', title: 'b', line: 'c' }, true)).toBe(false);
    expect(beat.value).toBe(false);
  });
});
