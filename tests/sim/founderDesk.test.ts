// The founder's desk (CONTENT §22b, 2026-10-30): twelve early cases that fire
// once a game, four of them on the first quarter's set weeks (2026-12-25), each option doing what its preview says;
// price wars as one case a quarter; the retired bank-branch cases never roll.
import { describe, expect, it } from 'vitest';
import { FOUNDER_DESK, INCIDENTS, PRICE_WAR } from '../../src/config/balance';
import { INCIDENT_PARAMS as P } from '../../src/data/incidentParams';
import { INCIDENT_SPECS } from '../../src/data/incidents';
import { FOUNDER_SPECS } from '../../src/data/incidentsFounder';
import { LEDGER_TEMPLATES } from '../../src/data/ledgerTemplates';
import * as cmd from '../../src/sim/commands';
import { planCut, ratingMod, takeupMult } from '../../src/sim/incident/effects';
import { earlyCase, founderDeskOpen } from '../../src/sim/incident/founderRules';
import {
  forceIncident,
  incidentChance,
  raiseIncident,
  runIncidents,
} from '../../src/sim/incidents';
import { newGame } from '../../src/sim/newGame';
import { hashSeed, stream } from '../../src/sim/rng';
import { newScenario } from '../../src/sim/scenarios';
import { advanceWeeks } from '../../src/sim/engine';
import { averageLot, handleIncidents, openBranch } from '../../scripts/strategies/common';
import { deserialize, serialize } from '../../src/sim/save/serialize';
import { sharesHeld } from '../../src/sim/shares';
import type { GameState } from '../../src/sim/state';
import { privateValuation } from '../../src/sim/valuation';
import { identityGap } from '../helpers/mergers';
import { addOpenDataCenter, openBank } from '../helpers/incidents';

const FOUNDER_TYPES = Object.keys(FOUNDER_SPECS);
/** The four that only the first quarter's schedule raises. */
const EARLY_ONLY = ['RUSH_JOB', 'TEAM_TIRED', 'BAD_REVIEW', 'RIVAL_STUNT'];

/** Cases the schedule leaves to the later rolls. */
const LATER_ONLY = ['ANGEL_OFFER', 'MANAGER_POACHED', 'VIRAL_DEMO', 'FEATURE_REQUEST', 'HACKATHON'];

/** A lab past the first quarter's schedule, when the desk rolls. */
function deskBank() {
  const r = openBank();
  r.s.clock.week = Math.max(...FOUNDER_DESK.earlyWeeks) + 1;
  return r;
}

/** Forces `type`, resolves `option`, and checks the books; returns what the case needs. */
function play(
  type: string,
  option: string,
  setup?: (s: GameState, b: GameState['branches'][string]) => void,
) {
  const { s, b } = deskBank();
  setup?.(s, b);
  s.rng.incidents = hashSeed(7, type);
  const inc = forceIncident(s, type, 'company');
  expect(inc, type).toBeDefined();
  const cash = s.company.cash;
  const r = cmd.resolveIncident(s, inc!.id, option);
  expect(r.ok, `${type}/${option}`).toBe(true);
  expect(identityGap(s)).toBeLessThan(1);
  return { s, b, inc: inc!, cash, outcome: r.ok ? r.outcome : undefined };
}

describe("the founder's desk catalog", () => {
  it('has twelve company cases that fire once a game, each with a Ledger story', () => {
    expect(FOUNDER_TYPES).toHaveLength(12);
    for (const type of FOUNDER_TYPES) {
      const spec = INCIDENT_SPECS[type]!;
      expect(spec.scope, type).toBe('company');
      const early = EARLY_ONLY.includes(type);
      expect(spec.trigger, type).toBe(early ? 'triggered' : 'rolled');
      expect(spec.baseP, type).toBe(early ? undefined : FOUNDER_DESK.baseP);
      expect(spec.cooldownWeeks, type).toBe(INCIDENTS.onceWeeks);
      expect(spec.options.map((o) => o.id)).toContain(spec.worst);
      expect(`INCIDENT_${type}` in LEDGER_TEMPLATES, type).toBe(true);
    }
  });

  it('opens with an open sales office in the first three years, rests between cases, and never repeats one', () => {
    const { s } = deskBank();
    expect(founderDeskOpen(s)).toBe(true);
    expect(incidentChance(s, 'PRESS_INTERVIEW', 'company')).toBe(FOUNDER_DESK.baseP);
    const inc = forceIncident(s, 'PRESS_INTERVIEW', 'company')!;
    // A pending founder case closes the desk; so does the rest after it.
    expect(founderDeskOpen(s)).toBe(false);
    expect(incidentChance(s, 'HACKATHON', 'company')).toBe(0);
    cmd.resolveIncident(s, inc.id, 'decline');
    expect(founderDeskOpen(s)).toBe(false);
    s.clock.week += FOUNDER_DESK.gapWeeks;
    expect(founderDeskOpen(s)).toBe(true);
    // Once a game: the same case never comes back, others still can.
    expect(raiseIncident(s, 'PRESS_INTERVIEW', 'company', 'company')).toBeUndefined();
    expect(incidentChance(s, 'HACKATHON', 'company')).toBe(FOUNDER_DESK.baseP);
    // The desk closes for good after untilWeek.
    s.clock.week = FOUNDER_DESK.untilWeek;
    expect(founderDeskOpen(s)).toBe(false);
    expect(incidentChance(s, 'HACKATHON', 'company')).toBe(0);
  });
});

/** Plays a new lab with one office to week 13, answering every case; returns founder cases by week. */
function firstQuarter(s: GameState): Record<number, string> {
  const lot = averageLot(s)!;
  openBranch(s, lot, {
    lending: true,
    delegate: { staffing: true, loans: true, marketing: true, products: false },
  });
  const raised: Record<number, string> = {};
  for (let w = 1; w <= 13; w++) {
    advanceWeeks(s, 1);
    for (const i of s.incidents.active) if (i.type in FOUNDER_SPECS) raised[w] = i.type;
    handleIncidents(s);
  }
  return raised;
}

describe('the first quarter', () => {
  it('brings a different case on each scheduled week, never one kept for later', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const raised = firstQuarter(newGame({ seed, cityId: 'cal' }));
      expect(Object.keys(raised).map(Number)).toEqual([...FOUNDER_DESK.earlyWeeks]);
      const types = Object.values(raised);
      expect(new Set(types).size).toBe(types.length);
      for (const later of LATER_ONLY) expect(types).not.toContain(later);
    }
  });

  it('leaves scenarios and the daily lab alone, so their medals hold', () => {
    const { s } = openBank();
    s.clock.week = FOUNDER_DESK.earlyWeeks[0]!;
    const rng = stream(s, 'incidents');
    expect(earlyCase(s, rng)).toBeDefined();
    expect(founderDeskOpen(s)).toBe(false);
    const run = newScenario({ seed: 3, cityId: 'cal' }, 'behind');
    // The rescue lab is half a year old when you get it: no schedule in those weeks either.
    const rescue = newScenario({ seed: 3, cityId: 'cal' }, 'rescue');
    for (const type of EARLY_ONLY)
      expect(rescue.incidents.cooldowns[`${type}:company`]).toBeUndefined();
    expect(rescue.scenario!.startWeek).toBe(rescue.clock.week);
    s.scenario = run.scenario;
    expect(earlyCase(s, rng)).toBeUndefined();
    expect(founderDeskOpen(s)).toBe(true);
  });

  it('waits for an office with customers and for the last case to be answered', () => {
    const { s, b } = openBank();
    s.clock.week = FOUNDER_DESK.earlyWeeks[1]!;
    const rng = stream(s, 'incidents');
    b.customers = 0;
    expect(earlyCase(s, rng)).toBeUndefined();
    b.customers = 100;
    forceIncident(s, 'TEAM_TIRED', 'company');
    expect(earlyCase(s, rng)).toBeUndefined();
  });

  it('a rush job pays now and tires the team', () => {
    const { s, b, cash } = play('RUSH_JOB', 'take');
    const { b: fresh } = deskBank();
    expect(s.company.cash - cash).toBeCloseTo(P.RUSH_JOB.fee);
    expect(b.staff.morale - fresh.staff.morale).toBeCloseTo(P.RUSH_JOB.morale);
  });

  it('a tired team can rest, eat or push on', () => {
    const { b: fresh } = deskBank();
    const rest = play('TEAM_TIRED', 'rest');
    expect(rest.b.staff.morale - fresh.staff.morale).toBeCloseTo(P.TEAM_TIRED.restMorale);
    expect(ratingMod(rest.s, rest.b, 'service')).toBeCloseTo(P.TEAM_TIRED.restService);
    const dinner = play('TEAM_TIRED', 'dinner');
    expect(dinner.cash - dinner.s.company.cash).toBeCloseTo(P.TEAM_TIRED.dinnerCost);
    expect(dinner.b.staff.morale - fresh.staff.morale).toBeCloseTo(P.TEAM_TIRED.dinnerMorale);
    const push = play('TEAM_TIRED', 'push');
    expect(push.b.staff.morale - fresh.staff.morale).toBeCloseTo(P.TEAM_TIRED.pushMorale);
  });

  it('a bad review can be fixed, answered or left', () => {
    const { b: fresh } = deskBank();
    const fixed = play('BAD_REVIEW', 'fix');
    expect(fixed.cash - fixed.s.company.cash).toBeCloseTo(P.BAD_REVIEW.fixCost);
    expect(ratingMod(fixed.s, fixed.b, 'overall')).toBeCloseTo(P.BAD_REVIEW.fixOverall);
    const reply = play('BAD_REVIEW', 'reply');
    expect(reply.b.awareness - fresh.awareness).toBeCloseTo(P.BAD_REVIEW.replyAwareness);
    expect(reply.outcome).toBeDefined();
    const left = play('BAD_REVIEW', 'leave');
    expect(ratingMod(left.s, left.b, 'overall')).toBeCloseTo(P.BAD_REVIEW.leaveOverall);
  });

  it("a rival's giveaway can be matched, advertised against or ignored", () => {
    const { b: fresh } = deskBank();
    const R = P.RIVAL_STUNT;
    const match = play('RIVAL_STUNT', 'match');
    expect(match.cash - match.s.company.cash).toBeCloseTo(R.matchCost);
    expect(takeupMult(match.s, R.product)).toBeCloseTo(R.matchTakeup);
    expect(Object.values(match.s.rivals).map((r) => r.name)).toContain(match.inc.data.rival);
    const ads = play('RIVAL_STUNT', 'ads');
    expect(ads.b.awareness - fresh.awareness).toBeCloseTo(R.adsAwareness);
    const ignore = play('RIVAL_STUNT', 'ignore');
    expect(takeupMult(ignore.s, R.product)).toBeCloseTo(R.ignoreTakeup);
  });
});

describe("the founder's desk cases", () => {
  it('a viral demo lifts awareness everywhere, more when you push it', () => {
    const { b: fresh } = deskBank();
    const pushed = play('VIRAL_DEMO', 'push');
    const enjoyed = play('VIRAL_DEMO', 'enjoy');
    expect(pushed.cash - pushed.s.company.cash).toBeCloseTo(P.VIRAL_DEMO.pushCost);
    expect(pushed.b.awareness - fresh.awareness).toBeCloseTo(P.VIRAL_DEMO.pushAwareness);
    expect(enjoyed.b.awareness - fresh.awareness).toBeCloseTo(P.VIRAL_DEMO.enjoyAwareness);
  });

  it('a feature request can be built, promised or declined', () => {
    const built = play('FEATURE_REQUEST', 'build');
    expect(built.cash - built.s.company.cash).toBeCloseTo(P.FEATURE_REQUEST.buildCost);
    expect(ratingMod(built.s, built.b, 'products')).toBeCloseTo(P.FEATURE_REQUEST.buildProducts);
    const promised = play('FEATURE_REQUEST', 'promise');
    expect(ratingMod(promised.s, promised.b, 'products')).toBeCloseTo(
      P.FEATURE_REQUEST.promiseProducts,
    );
    const declined = play('FEATURE_REQUEST', 'decline');
    expect(ratingMod(declined.s, declined.b, 'products')).toBe(0);
  });

  it("the angel's cheque brings cash in for new shares at a discount", () => {
    const { s, inc, cash } = play('ANGEL_OFFER', 'take');
    const raised = Number(inc.data.raised);
    expect(raised).toBeGreaterThan(0);
    expect(s.company.cash - cash).toBeCloseTo(raised);
    const investor = String(inc.data.investor);
    const holder = s.stock.holders.find((h) => h.name === investor);
    expect(holder?.kind).toBe('fund');
    expect(sharesHeld(s, holder!.id)).toBe(Number(inc.data.shares));
    expect(s.stock.placements.at(-1)?.investor).toBe(investor);
    // Declining keeps the cap table as it was, and a listed lab never gets the offer.
    const kept = play('ANGEL_OFFER', 'decline');
    expect(kept.s.stock.holders).toHaveLength(1);
    const { s: listed } = deskBank();
    listed.stock.status = 'public';
    expect(incidentChance(listed, 'ANGEL_OFFER', 'company')).toBe(0);
  });

  it("the angel's cheque is a fair price for the stake, never $0", () => {
    const { s } = deskBank();
    const worth = privateValuation(s) * s.company.sharesOutstanding;
    const inc = forceIncident(s, 'ANGEL_OFFER', 'company')!;
    const { angelPct, angelDiscount } = FOUNDER_DESK;
    expect(Number(inc.data.raised)).toBeCloseTo(worth * angelPct * (1 - angelDiscount), 0);
    expect(String(inc.data.text)).not.toMatch(/\$0\b/);
    expect(inc.options[0]!.effect).not.toMatch(/\$0\b/);
  });

  it('no angel calls on a lab worth next to nothing', () => {
    const { s } = deskBank();
    expect(incidentChance(s, 'ANGEL_OFFER', 'company')).toBeGreaterThan(0);
    // The same lab, overdrawn and with no customers.
    s.company.cash = -500_000;
    for (const b of Object.values(s.branches)) b.customers = 0;
    expect(privateValuation(s) * s.company.sharesOutstanding).toBeLessThan(
      FOUNDER_DESK.angelMinCheque,
    );
    expect(incidentChance(s, 'ANGEL_OFFER', 'company')).toBe(0);
  });

  it('a $0 offer waiting in an older save is withdrawn and may come again', () => {
    const { s } = deskBank();
    forceIncident(s, 'VIRAL_DEMO', 'company');
    forceIncident(s, 'ANGEL_OFFER', 'company');
    const old = { ...(JSON.parse(serialize(s)) as object), schemaVersion: 39 };
    const loaded = deserialize(JSON.stringify(old));
    expect(loaded.incidents.active.map((i) => i.type)).toEqual(['VIRAL_DEMO']);
    expect(loaded.incidents.cooldowns['ANGEL_OFFER:company']).toBeUndefined();
    // A save from this version keeps its offer.
    expect(deserialize(serialize(s)).incidents.active).toHaveLength(2);
  });

  it('an interview lifts awareness and sometimes leaves a gaffe', () => {
    const outcomes = new Set<string>();
    for (let seed = 0; seed < 12; seed++) {
      const { s, b } = deskBank();
      const before = b.awareness;
      const inc = forceIncident(s, 'PRESS_INTERVIEW', 'company')!;
      s.rng.incidents = hashSeed(seed, 'talk');
      const r = cmd.resolveIncident(s, inc.id, 'talk');
      expect(r.ok).toBe(true);
      expect(b.awareness - before).toBeCloseTo(P.PRESS_INTERVIEW.awareness);
      if (r.ok && r.outcome) outcomes.add(r.outcome);
      const gaffe = ratingMod(s, b, 'overall');
      expect([0, P.PRESS_INTERVIEW.gaffeOverall]).toContain(Number(gaffe.toFixed(6)));
    }
    expect(outcomes.size).toBe(2);
  });

  it('a poached manager stays for a raise or leaves the office unmanaged', () => {
    const hire = (s: GameState, b: GameState['branches'][string]) => {
      const cand = s.people.managerCandidates[b.cityId]![0]!;
      expect(cmd.hireManager(s, b.id, cand.id).ok).toBe(true);
    };
    const { s: noMgr } = deskBank();
    expect(incidentChance(noMgr, 'MANAGER_POACHED', 'company')).toBe(0);
    const kept = play('MANAGER_POACHED', 'counter', hire);
    const mgr = kept.s.people.managers[kept.b.managerId!]!;
    expect(mgr.salary).toBeGreaterThan(
      Number(kept.inc.data.raise) / P.MANAGER_POACHED.raiseShare - 1,
    );
    expect(String(kept.inc.data.manager)).toBe(mgr.name);
    const gone = play('MANAGER_POACHED', 'release', hire);
    expect(gone.b.managerId).toBeUndefined();
    expect(gone.outcome).toMatch(/has joined/);
  });

  it('a cloud outage costs burst money or a week offline, and never hits a lab with its own GPUs', () => {
    const rented = (s: GameState) => {
      s.compute.demandGpus = 500;
    };
    const paid = play('CLOUD_OUTAGE', 'burst', rented);
    expect(paid.cash - paid.s.company.cash).toBeCloseTo(Number(paid.inc.data.burst));
    expect(paid.s.compute.outageWeeksLeft).toBe(0);
    const dark = play('CLOUD_OUTAGE', 'ride', rented);
    expect(dark.s.compute.outageWeeksLeft).toBe(P.CLOUD_OUTAGE.outageWeeks);
    expect(dark.s.events.log.some((e) => e.type === 'INCIDENT_NEWS')).toBe(true);
    const { s: owner } = deskBank();
    owner.compute.demandGpus = 500;
    addOpenDataCenter(owner, false);
    expect(incidentChance(owner, 'CLOUD_OUTAGE', 'company')).toBe(0);
  });

  it('a hackathon and course credits lift take-up of the API and Plus', () => {
    const { b: fresh } = deskBank();
    const h = play('HACKATHON', 'sponsor');
    expect(takeupMult(h.s, P.HACKATHON.product)).toBeCloseTo(P.HACKATHON.takeup);
    expect(h.b.awareness - fresh.awareness).toBeCloseTo(P.HACKATHON.awareness);
    const c = play('CAMPUS_CREDITS', 'give');
    expect(takeupMult(c.s, P.CAMPUS_CREDITS.product)).toBeCloseTo(P.CAMPUS_CREDITS.takeup);
    expect(c.cash - c.s.company.cash).toBeCloseTo(P.CAMPUS_CREDITS.creditsCost);
    const passed = play('HACKATHON', 'pass');
    expect(takeupMult(passed.s, P.HACKATHON.product)).toBe(1);
  });
});

describe('price wars as one case a quarter', () => {
  it('names every city, matches in all of them, and waits a quarter before the next case', () => {
    const { s } = deskBank();
    const inc = raiseIncident(s, 'PRICE_WAR', 'company', 'company', {
      bank: 'Nimbus Labs and 1 other lab',
      bump: PRICE_WAR.bump,
      cityIds: 'cal,tor,van,sea',
    })!;
    expect(inc).toBeDefined();
    expect(String(inc.data.text)).toContain('Calgary, Toronto, Vancouver and 1 more city');
    expect(String(inc.data.text)).toContain('Nimbus Labs and 1 other lab');
    cmd.resolveIncident(s, inc.id, 'match');
    for (const city of ['cal', 'tor', 'van', 'sea'])
      expect(planCut(s, city)).toBeCloseTo(P.PRICE_WAR.matchCut);
    expect(planCut(s, 'nyc')).toBe(0);
    expect(
      raiseIncident(s, 'PRICE_WAR', 'company', 'company', {
        bank: 'X',
        bump: 0.05,
        cityIds: 'nyc',
      }),
    ).toBeUndefined();
    s.clock.week += PRICE_WAR.caseWeeks;
    runIncidents(s);
    expect(
      raiseIncident(s, 'PRICE_WAR', 'company', 'company', {
        bank: 'X',
        bump: 0.05,
        cityIds: 'nyc',
      }),
    ).toBeDefined();
  });

  it("still answers an older save's per-city case in its city", () => {
    const { s } = deskBank();
    const inc = raiseIncident(s, 'PRICE_WAR', 'city', 'cal', { bank: 'Nimbus Labs', bump: 0.05 })!;
    expect(String(inc.data.text)).toContain('in Calgary');
    cmd.resolveIncident(s, inc.id, 'match');
    expect(planCut(s, 'cal')).toBeCloseTo(P.PRICE_WAR.matchCut);
  });
});

describe('retired bank-branch cases', () => {
  it('a break-in and a heatwave no longer roll, but an open case from an old save still resolves', () => {
    for (const type of ['ROBBERY', 'BRANCH_FLOOD']) {
      expect(INCIDENT_SPECS[type]!.trigger).toBe('triggered');
      const { s, b } = deskBank();
      const inc = raiseIncident(s, type, 'branch', b.id, { loss: 50_000, net: 10_000 })!;
      expect(inc).toBeDefined();
      expect(cmd.resolveIncident(s, inc.id, INCIDENT_SPECS[type]!.worst).ok).toBe(true);
    }
  });
});
