// The inside of a training run (race update R1, SIMULATION §16.12): how a bet
// shapes the odds, how choices move them, which event comes next, and the loss
// curve. A run's place in its odds (`luck`) is fixed the week it starts; the
// curve leaks it as the run goes on, and the choices move the odds around it.
import {
  RACE_ASKS,
  TRAINING,
  TRAINING_CURVE,
  TRAINING_RISK,
  TRAINING_SLOTS,
} from '../config/balance';
import { TRAINING_BETS, type TrainingBet } from '../data/trainingBets';
import {
  TRAINING_EVENTS,
  type TrainingEffect,
  type TrainingEventSpec,
} from '../data/trainingEvents';
import type { Pentagon } from '../data/types';
import { starOdds } from './development';
import { dexp, dpow } from './detmath';
import { clamp } from './math';
import { bestRivalModel } from './rivalModels';
import { stream } from './rng';
import type { GameState, TrainingRun } from './state';
import { yourResearchers } from './talent';

/** Star odds for a score under a bet: `sharp` narrows or widens them. */
export function betOdds(score: number, bet?: TrainingBet): number[] {
  const raw = starOdds(score);
  if (!bet) return raw;
  const shaped = raw.map((p) => dpow(Math.max(p, 1e-9), TRAINING_BETS[bet].sharp));
  const total = shaped.reduce((a, b) => a + b, 0);
  return shaped.map((p) => p / total);
}

/** The result `luck` (0–1) lands on in `odds`: 1–5 stars. */
export function starsAt(odds: number[], luck: number): number {
  let sum = 0;
  for (let i = 0; i < odds.length; i++) {
    sum += odds[i]!;
    if (luck < sum) return i + 1;
  }
  return odds.length;
}

/** Everything a fresh run carries beyond its settings. */
export function openRun(
  state: GameState,
  weeks: number,
  bet: TrainingBet,
): Pick<TrainingRun, 'bet' | 'luck' | 'curve' | 'risk' | 'slots' | 'beats'> {
  const rng = stream(state, 'trainingEvents');
  const truce = Object.values(state.rivals).some(
    (r) => (r.race?.truceUntil ?? -1) > state.clock.week,
  );
  const n = TRAINING_SLOTS.perTerm[weeks] ?? 2;
  const slots = Array.from({ length: n }, (_, i) => {
    const share = (i + 0.5 + rng.range(-TRAINING_SLOTS.jitter, TRAINING_SLOTS.jitter)) / n;
    return Math.max(1, Math.round(weeks * (TRAINING_SLOTS.from + share * TRAINING_SLOTS.span)));
  });
  return {
    bet,
    luck: rng.next(),
    curve: [1],
    risk:
      TRAINING_RISK.base +
      TRAINING_BETS[bet].risk +
      (TRAINING_RISK.perTerm[weeks] ?? 0) -
      (truce ? RACE_ASKS.truceRisk : 0),
    slots,
    beats: [],
  };
}

/** Loss the run was expected to show at `share` of the way, 1 → TRAINING_CURVE.floor. */
export function expectedLoss(share: number): number {
  const { floor, rate } = TRAINING_CURVE;
  const end = dexp(-rate);
  return floor + (1 - floor) * ((dexp(-rate * share) - end) / (1 - end));
}

/** Adds this week's point to the curve: expectation, the leak of where it will land, noise and any spike. */
export function traceLoss(state: GameState, run: TrainingRun): void {
  if (!run.curve || run.luck === undefined) return;
  const C = TRAINING_CURVE;
  const share = clamp(run.progress / run.weeks, 0, 1);
  const stars = starsAt(run.odds, run.luck);
  const seen = clamp((share - C.leakFrom) / (1 - C.leakFrom), 0, 1);
  const lead = ((stars - 3) / 2) * C.leak * seen;
  const noise = stream(state, 'trainingEvents').normal(0, C.noise * (1 - share / 2));
  const loss = expectedLoss(share) - lead + noise + (run.bump ?? 0);
  run.curve.push(Math.round(clamp(loss, C.min, C.max) * 1000) / 1000);
  run.bump = (run.bump ?? 0) * C.bumpFade;
}

/** Applies one effect to the run and redraws its odds. */
export function applyEffect(run: TrainingRun, fx: TrainingEffect | undefined): void {
  if (!fx) return;
  if (fx.weeks) run.weeks = Math.max(Math.ceil(run.progress) + 1, run.weeks + fx.weeks);
  if (fx.score && run.score !== undefined) {
    run.score += fx.score;
    run.odds = betOdds(run.score, run.bet);
  }
  if (fx.risk) run.risk = clamp((run.risk ?? 0) + fx.risk, 0, 1);
  if (fx.lift) run.liftBonus = (run.liftBonus ?? 0) + fx.lift;
  if (fx.axis) {
    const was = run.axis ?? [0, 0, 0, 0, 0];
    run.axis = was.map((v, i) => v + fx.axis![i]!) as Pentagon;
  }
}

/** The lift a finished run gives: stars, focus, the bet and the choices together. */
export function runLift(run: TrainingRun, stars: number): Pentagon {
  const bet = run.bet && TRAINING_BETS[run.bet];
  const mult = (bet?.lift ?? 1) * (1 + (run.liftBonus ?? 0));
  const i = clamp(Math.round(stars), 1, 5) - 1;
  return Array.from({ length: 5 }, (_, axis) => {
    const base = TRAINING.starLift[i]! + (axis === run.focus ? TRAINING.focusLift[i]! : 0);
    const extra = (run.axis?.[axis] ?? 0) + (axis === 4 ? (bet?.efficiency ?? 0) : 0);
    return base * mult + extra;
  }) as Pentagon;
}

/** Lines up a follow-up event, with a slot of its own if the run may still ask one more. */
export function lineUp(run: TrainingRun, eventId: string): void {
  const T = TRAINING_SLOTS;
  run.next = eventId;
  const cap = run.weeks <= T.shortTerm ? T.maxShort : T.maxLong;
  if (run.slots?.length === 0 && (run.beats?.length ?? 0) < cap)
    run.slots = [Math.ceil(run.progress) + T.linkedAfter];
}

function possible(state: GameState, run: TrainingRun, e: TrainingEventSpec): boolean {
  if (e.linked || run.beats?.some((b) => b.event === e.id)) return false;
  const late = run.progress / run.weeks >= 0.5;
  if ((e.when === 'early' && late) || (e.when === 'late' && !late)) return false;
  if (e.needs === 'researcher') return yourResearchers(state).length > 0;
  if (e.needs === 'rival') return bestRivalModel(state) !== undefined;
  if (e.needs === 'long') return run.weeks >= TRAINING_SLOTS.longFrom;
  if (e.needs) return run.bet === e.needs;
  return true;
}

/** The event due this week, or undefined. Uses up the slot it lands in. */
export function dueEvent(state: GameState, run: TrainingRun): TrainingEventSpec | undefined {
  const slot = run.slots?.[0];
  if (slot === undefined || run.progress < slot || run.progress >= run.weeks) return undefined;
  run.slots = run.slots!.slice(1);
  if (run.next) {
    const linked = TRAINING_EVENTS[run.next];
    delete run.next;
    if (linked) return linked;
  }
  const pool = Object.values(TRAINING_EVENTS).filter((e) => possible(state, run, e));
  const seen = state.training.seen ?? [];
  const fresh = pool.filter((e) => !seen.includes(e.id));
  const from = fresh.length > 0 ? fresh : pool;
  if (from.length === 0) return undefined;
  const pick = stream(state, 'trainingEvents').pick(from);
  state.training.seen = [...seen, pick.id].slice(-TRAINING_SLOTS.remember);
  return pick;
}
