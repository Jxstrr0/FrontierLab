// The daily challenge (race update R6, SIMULATION §27): which lab the day is,
// the phone's log of results, the streak and the text to share. Pure: the
// calendar day comes in as a YYYY-MM-DD key, never from the clock.
// Rules shared with the other Longlight dailies: the first finished run of a
// day counts, later ones are practice, and a day missed ends the streak.
import { DAILY } from '../config/balance';
import { START_CITIES } from '../data/cities';
import { MEDAL_NAME, MEDAL_SQUARE, NOT_PLAYED_SQUARE } from '../data/scenarios';
import { hashSeed } from './rng';
import { SCENARIO_IDS, type Medal, type ScenarioId, type ScenarioResult } from './scenarioTypes';

const DAY_MS = 86_400_000;
const KEY = /^\d{4}-\d{2}-\d{2}$/;
/** Results dated further ahead than this are dropped (a clock set wrong for a while). */
const AHEAD_DAYS = 7;

export interface DayResult {
  score: number;
  medal: Medal;
}

export interface DailyLog {
  days: Record<string, DayResult>;
  /** The unfinished run kept on this phone: its day and the week it has reached. */
  run?: { day: string; week: number };
  /** Best medal per career scenario. */
  medals: Partial<Record<ScenarioId, Medal>>;
}

const dayMs = (key: string): number => Date.parse(`${key}T00:00:00Z`);

/** A real calendar day, not just the right shape (2026-02-31 is not one). */
export function isDayKey(key: unknown): key is string {
  if (typeof key !== 'string' || !KEY.test(key)) return false;
  const ms = dayMs(key);
  return Number.isFinite(ms) && new Date(ms).toISOString().slice(0, 10) === key;
}

export const shiftDay = (key: string, days: number): string =>
  new Date(dayMs(key) + days * DAY_MS).toISOString().slice(0, 10);

/** The challenge's number; below 1 before the first one. */
export const dailyNumber = (key: string): number =>
  Math.round((dayMs(key) - dayMs(DAILY.firstDay)) / DAY_MS) + 1;

export interface DailyLab {
  seed: number;
  cityId: string;
  scenario: ScenarioId;
}

/** The day's lab. Scenarios come round in blocks, so all four turn up every four days. */
export function dailyLab(key: string): DailyLab {
  const n = dailyNumber(key) - 1;
  const [seed, city] = hashSeed(0, `frontier-lab-daily:${key}`) as [number, number];
  const block = Math.floor(n / SCENARIO_IDS.length);
  const order = [...SCENARIO_IDS]
    .map((id) => ({ id, at: hashSeed(block, `frontier-lab-daily-order:${id}`)[0]! >>> 0 }))
    .sort((a, b) => a.at - b.at);
  const slot = n - block * SCENARIO_IDS.length;
  return {
    seed: (seed >>> 0) % 1_000_000,
    cityId: START_CITIES[(city >>> 0) % START_CITIES.length]!,
    scenario: order[slot]!.id,
  };
}

export const emptyLog = (): DailyLog => ({ days: {}, medals: {} });

const isMedal = (m: unknown): m is Medal => m === 0 || m === 1 || m === 2 || m === 3;

/** Rebuilds a stored log field by field: storage can hold anything. */
export function tidyLog(raw: unknown, today: string): DailyLog {
  const log = emptyLog();
  if (typeof raw !== 'object' || raw === null) return log;
  const { days, run, medals } = raw as Record<string, unknown>;
  const from = shiftDay(today, -DAILY.keepDays);
  const to = shiftDay(today, AHEAD_DAYS);
  if (typeof days === 'object' && days !== null)
    for (const [key, r] of Object.entries(days as Record<string, Partial<DayResult> | null>)) {
      if (!isDayKey(key) || key < from || key > to) continue;
      if (r && isMedal(r.medal) && Number.isFinite(r.score))
        log.days[key] = { score: r.score!, medal: r.medal };
    }
  const at = run as { day?: unknown; week?: unknown } | null | undefined;
  if (at && isDayKey(at.day) && Number.isInteger(at.week) && (at.week as number) >= 0)
    log.run = { day: at.day, week: at.week as number };
  if (typeof medals === 'object' && medals !== null)
    for (const id of SCENARIO_IDS) {
      const m = (medals as Record<string, unknown>)[id];
      if (isMedal(m)) log.medals[id] = m;
    }
  return log;
}

/** Files a finished daily run. True when it is the day's first, the one that counts. */
export function recordDaily(log: DailyLog, day: string, result: ScenarioResult): boolean {
  delete log.run;
  if (log.days[day]) return false;
  log.days[day] = { score: result.score, medal: result.medal };
  return true;
}

export function recordScenario(log: DailyLog, id: ScenarioId, medal: Medal): void {
  log.medals[id] = Math.max(log.medals[id] ?? 0, medal) as Medal;
}

/** Days in a row played, up to today or, with today still open, yesterday. */
export function dailyStreak(log: DailyLog, today: string): number {
  let key = log.days[today] ? today : shiftDay(today, -1);
  let n = 0;
  while (log.days[key]) {
    n += 1;
    key = shiftDay(key, -1);
  }
  return n;
}

/** The last seven days up to `day`, oldest first, a square each. */
export function weekSquares(log: DailyLog, day: string): string {
  let out = '';
  for (let i = 6; i >= 0; i--) {
    const r = log.days[shiftDay(day, -i)];
    out += r ? MEDAL_SQUARE[r.medal] : NOT_PLAYED_SQUARE;
  }
  return out;
}

/** The text to share. `score` comes in already written out. Nothing in it is about the player. */
export function shareText(log: DailyLog, day: string, scenario: string, score: string): string {
  const r = log.days[day];
  const streak = dailyStreak(log, day);
  return [
    `Frontier Lab daily #${dailyNumber(day)}: ${scenario}`,
    r ? `${MEDAL_NAME[r.medal]}, ${score} ARR after two years` : '',
    `${weekSquares(log, day)}${streak > 1 ? ` · ${streak} days in a row` : ''}`,
    'https://frontierlab.longlight.games/',
  ]
    .filter(Boolean)
    .join('\n');
}
