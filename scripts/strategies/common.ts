// Shared helpers for scripted strategies: choosing lots, building, hiring and
// pricing through commands, for branches in every city the bank runs.
import { RIVAL_RADIUS } from '../../src/config/balance';
import { REFERENCE_BUILDS, type BuildSpec } from '../../src/data/equipment';
import { PRODUCTS } from '../../src/data/products';
import * as cmd from '../../src/sim/commands';
import { roundToStep } from '../../src/sim/math';
import { trainingEventOf } from '../../src/data/incidentsTraining';
import { leaningChoice, type TrainingLean } from '../../src/sim/incident/trainingRules';
import { managerChoice, optionBlocker } from '../../src/sim/incidents';
import { countryOfCity, defaultPrice } from '../../src/sim/rates';
import type { GameState, Lot } from '../../src/sim/state';

/** Products past the starting Plans that a strategy switches on when it "lends" (C3a: API and apps). */
export const LENDING = [
  'api',
  'batch_api',
  'fine_tuning',
  'code_assistant',
  'agent_studio',
  'creative_suite',
];

/**
 * An "average lot" for calibration (SIMULATION §25): the median-rent free lot in
 * Midtown, the district whose income index is 1.00.
 */
export function averageLot(state: GameState): Lot | undefined {
  const free = freeLots(state)
    .filter((l) => l.district === 'midtown')
    .sort((a, b) => a.weeklyRent - b.weeklyRent);
  return free[Math.floor(free.length / 2)] ?? freeLots(state)[0];
}

/** A lot's appeal before crowding: foot traffic × income per √rent. */
export const lotScore = (lot: Lot): number =>
  (lot.footTraffic * lot.incomeIndex) / Math.sqrt(lot.weeklyRent);

/**
 * A free lot worth a branch: at least GOOD_LOT_SHARE of the best lot's appeal
 * in its city (occupied lots included), so the last few weak corners are left
 * and the player moves on to another city instead.
 */
const GOOD_LOT_SHARE = 0.25;

export function goodLots(state: GameState, cityId = state.world.currentCityId): Lot[] {
  const all = Object.values(state.world.lots).filter((l) => l.cityId === cityId);
  const best = Math.max(0, ...all.map(lotScore));
  return all.filter((l) => !l.occupant && lotScore(l) >= GOOD_LOT_SHARE * best);
}

/**
 * Best free lot in the city you're in by appeal, outside our own branches'
 * catchment; `goodOnly` keeps to goodLots.
 */
export function bestLot(state: GameState, goodOnly = false): Lot | undefined {
  // Tiles are per city, so only our branches in this city crowd a lot.
  const own = Object.values(state.branches)
    .map((b) => state.world.lots[b.lotId]!)
    .filter((l) => l.cityId === state.world.currentCityId);
  let best: Lot | undefined;
  let bestScore = -Infinity;
  for (const lot of goodOnly ? goodLots(state) : freeLots(state)) {
    const near = own.filter(
      (o) => Math.hypot(o.tile.x - lot.tile.x, o.tile.y - lot.tile.y) < RIVAL_RADIUS,
    ).length;
    const score = lotScore(lot) / (1 + near);
    if (score > bestScore) {
      bestScore = score;
      best = lot;
    }
  }
  return best;
}

/** Free lots in the city you're in. */
export function freeLots(state: GameState): Lot[] {
  return Object.values(state.world.lots).filter(
    (l) => !l.occupant && l.cityId === state.world.currentCityId,
  );
}

/** Builds, hires the best candidate and sets delegation. Returns the branch id or undefined. */
export function openBranch(
  state: GameState,
  lot: Lot,
  opts: {
    build?: BuildSpec;
    lending: boolean;
    delegate: { staffing: boolean; loans: boolean; marketing: boolean; products: boolean };
  },
): string | undefined {
  const r = cmd.buildBranch(state, { lotId: lot.id, build: opts.build ?? REFERENCE_BUILDS.mid });
  if (!r.ok) return undefined;
  const pool = state.people.managerCandidates[lot.cityId] ?? [];
  const best = [...pool].sort((a, b) => avgSkill(b) - avgSkill(a))[0];
  if (best) cmd.hireManager(state, r.branchId, best.id);
  for (const p of LENDING) cmd.setOffered(state, r.branchId, p, opts.lending);
  for (const [key, on] of Object.entries(opts.delegate)) {
    cmd.setDelegation(state, r.branchId, key as 'staffing', on);
  }
  return r.branchId;
}

const avgSkill = (m: { skills: Record<string, number> }) =>
  Object.values(m.skills).reduce((a, b) => a + b, 0) / 4;

/** Re-sets every rate product to the default rule plus an offset, so prices follow FTP. */
/**
 * Answers open incidents like a sensible owner: accept an emergency
 * recapitalisation, fund a frontier project at the board's capital review
 * (else bank the cash), otherwise take the option a branch manager would pick
 * (falling back to the first affordable one).
 * `fixed` names an option by incident type that the strategy always takes when it can.
 */
export function handleIncidents(
  state: GameState,
  fixed: Record<string, string> = {},
  lean: TrainingLean = 'steady',
): void {
  for (const inc of [...state.incidents.active]) {
    const training = trainingEventOf(inc.type);
    if (training) {
      cmd.resolveIncident(state, inc.id, leaningChoice(state, inc, training, lean));
      continue;
    }
    if (inc.type.startsWith('FINAL_')) {
      cmd.resolveIncident(state, inc.id, lean);
      continue;
    }
    const own = fixed[inc.type];
    const pick =
      own && !optionBlocker(state, inc, own)
        ? own
        : inc.type === 'RECAP_OFFER'
          ? 'accept'
          : inc.type === 'CAPITAL_REVIEW'
            ? optionBlocker(state, inc, 'project')
              ? 'bank'
              : 'project'
            : (() => {
                const choice = managerChoice(state, inc);
                if (!optionBlocker(state, inc, choice)) return choice;
                return inc.options.find((o) => !optionBlocker(state, inc, o.id))?.id;
              })();
    if (pick) cmd.resolveIncident(state, inc.id, pick);
  }
}

/**
 * Replaces managers rivals poached (§17.1): the best candidate, with staffing
 * and marketing delegated, and loans too where the branch lends to businesses.
 */
export function rehireManagers(state: GameState): void {
  for (const b of Object.values(state.branches)) {
    if (b.status !== 'open' || b.managerId) continue;
    const pool = state.people.managerCandidates[b.cityId] ?? [];
    const best = [...pool].sort((x, y) => avgSkill(y) - avgSkill(x))[0];
    if (!best || !cmd.hireManager(state, b.id, best.id).ok) continue;
    cmd.setDelegation(state, b.id, 'staffing', true);
    cmd.setDelegation(state, b.id, 'marketing', true);
    cmd.setDelegation(state, b.id, 'loans', b.offered.sbl?.on === true);
  }
}

export function followDefaults(
  state: GameState,
  depositOffset = 0,
  loanOffset = 0,
  lean: TrainingLean = 'steady',
  fixed: Record<string, string> = {},
): void {
  handleIncidents(state, fixed, lean);
  rehireManagers(state);
  for (const b of Object.values(state.branches)) {
    if (b.delegation.products) continue;
    const c = countryOfCity(state, b.cityId);
    for (const spec of Object.values(PRODUCTS)) {
      if (spec.priceType !== 'rate') continue;
      const offset = spec.category === 'deposits' ? depositOffset : loanOffset;
      cmd.setPrice(state, b.id, spec.id, roundToStep(defaultPrice(spec, c) + offset, spec.step));
    }
  }
}

export function buildCost(
  state: GameState,
  lot: Lot,
  build: BuildSpec = REFERENCE_BUILDS.mid,
): number {
  return cmd.buildQuote(state, lot.id, build).total;
}
