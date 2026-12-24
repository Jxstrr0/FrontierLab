// Rival AI models and the frontier (stage C6b, SIMULATION §16.12): every rival
// lab carries a model; each quarter some ship a new generation. The best
// rival model is the frontier, and how far it has risen since the game began
// raises the bar your own model is judged against (price headroom, the Model
// rating, contract chances). The benchmark leaderboard ranks every lab.
import {
  RACE,
  RACE_MILESTONE_FX,
  RACE_STYLE_NUMBERS,
  RIVAL_MODEL,
  WEEKS_PER_YEAR,
} from '../config/balance';
import { MODEL_FAMILIES, RIVAL_START_GENERATION } from '../data/modelNames';
import { pushEvent } from './events';
import { clamp } from './math';
import { launchRisk, passed } from './raceWorld';
import { raceOf, waitsOutPause } from './raceRecord';
import { stream, type Rng } from './rng';
import { rivalResearchGain } from './talent';
import type { GameState, RivalBank } from './state';
import { activeModel, modelQuality } from './underwriting';

const byId = (a: RivalBank, b: RivalBank) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

function activeRivals(state: GameState): RivalBank[] {
  return Object.values(state.rivals)
    .filter((r) => r.status === 'active')
    .sort(byId);
}

/** The best active rival model's quality, or undefined with no rivals left. */
export function bestRivalModel(state: GameState): number | undefined {
  let best: number | undefined;
  for (const r of activeRivals(state))
    if (r.model && (best === undefined || r.model.quality > best)) best = r.model.quality;
  return best;
}

/** §16.12: how far the frontier has risen since the game began (never below 0). */
export function frontierRise(state: GameState): number {
  const best = bestRivalModel(state);
  return best === undefined ? 0 : Math.max(0, best - state.training.frontierBase);
}

function freeFamily(state: GameState): string {
  const used = new Set(Object.values(state.rivals).map((r) => r.model?.name.replace(/ \d+$/, '')));
  return MODEL_FAMILIES.find((f) => !used.has(f)) ?? MODEL_FAMILIES[0];
}

/**
 * Gives a rival its first model: startQuality + U(startSpread) at the start of
 * a game, or lateGap under the best rival model for a lab founded later.
 */
export function seedRivalModel(state: GameState, rng: Rng, rival: RivalBank, late: boolean): void {
  if (rival.model) return;
  const best = bestRivalModel(state);
  const quality =
    late && best !== undefined
      ? best - RIVAL_MODEL.lateGap
      : RIVAL_MODEL.startQuality + rng.range(...RIVAL_MODEL.startSpread);
  rival.model = {
    name: `${freeFamily(state)} ${RIVAL_START_GENERATION}`,
    generation: RIVAL_START_GENERATION,
    quality,
    releasedWeek: state.clock.week,
  };
}

/** New game (and migration 14 → 15): every rival's model, then the frontier's base. */
export function seedRivalModels(state: GameState): void {
  const rng = stream(state, 'rivalModels');
  for (const r of Object.values(state.rivals).sort(byId)) seedRivalModel(state, rng, r, false);
  state.training.frontierBase = bestRivalModel(state) ?? RIVAL_MODEL.startQuality;
}

/**
 * §16.12: holds the field near its pace whatever its size. The line starts at
 * the best rival's quality when the race began and climbs perYear a year.
 */
export function pace(state: GameState): number {
  const best = bestRivalModel(state) ?? 0;
  const from = (state.race.from ??= { week: state.clock.week, quality: best });
  const line =
    from.quality + (RIVAL_MODEL.perYear * (state.clock.week - from.week)) / WEEKS_PER_YEAR;
  return clamp(1 + RIVAL_MODEL.pull * (line - best), ...RIVAL_MODEL.paceRange);
}

/** Tick step 13, a quarter start: rivals without a model get one; some release a new generation. */
export function rivalModelsQuarter(state: GameState): void {
  const rng = stream(state, 'rivalModels');
  const mine = modelQuality(activeModel(state));
  for (const r of activeRivals(state)) {
    if (!r.model) {
      seedRivalModel(state, rng, r, true);
      continue;
    }
    const race = raceOf(state, r);
    const style = RACE_STYLE_NUMBERS[race.style];
    const before = bestRivalModel(state) ?? 0;
    const gap = Math.max(before, mine) - r.model.quality;
    // §16.17: a reckless lab that has fallen behind rushes.
    const rush = race.style === 'reckless' && gap >= RACE.rushGap;
    const quick = passed(state, 'quickening');
    const ships = rng.chance(
      style.ships + (rush ? RACE.rushShips : 0) + (quick ? RACE_MILESTONE_FX.quickShips : 0),
    );
    const step = rng.normal(style.gain, style.sigma) * (rush ? RACE.rushGain : 1);
    if (!ships || waitsOutPause(state, race)) continue;
    // §16.13 (C6c): the rival's researchers make each release bigger.
    const gain =
      Math.max(RIVAL_MODEL.minGain, step, style.chases * gap) * pace(state) +
      rivalResearchGain(state, r.id);
    const m = r.model;
    m.generation += 1;
    m.name = `${m.name.replace(/ \d+$/, '')} ${m.generation}`;
    m.quality = Math.min(RIVAL_MODEL.ceiling, m.quality + gain);
    m.releasedWeek = state.clock.week;
    race.risk = clamp(
      style.risk +
        (rush ? RACE.rushRisk : 0) +
        (quick ? RACE_MILESTONE_FX.quickRisk : 0) +
        rng.normal(0, RACE.riskSigma),
      0,
      1,
    );
    launchRisk(state, m.quality, race.risk, false);
    pushEvent(
      state,
      'RIVAL_MODEL_RELEASED',
      {
        rivalId: r.id,
        rival: r.name,
        model: m.name,
        quality: m.quality,
        leads: m.quality > before,
        rushed: rush,
      },
      m.quality > before ? 2 : 3,
    );
  }
}
