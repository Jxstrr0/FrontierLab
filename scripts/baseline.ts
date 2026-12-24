// The race baseline (docs/RACE_HANDOFF.md, R0 and R4): one scripted player over
// many seeds, boiled down to the medians the race targets are written against.
//   npm run baseline -- idle 1-20 15
//   npm run baseline -- idle,turtle,steady,aggressive,stress 1-20 15
// Prints a year-by-year median table in markdown and a summary line per strategy.
import { companyArr } from '../src/sim/arr';
import { balanceSheet } from '../src/sim/balanceSheet';
import { advanceWeeks } from '../src/sim/engine';
import { newGame } from '../src/sim/newGame';
import { bestRivalModel } from '../src/sim/rivalModels';
import { worldRisk } from '../src/sim/raceWorld';
import { activeModel, modelQuality } from '../src/sim/underwriting';
import { STRATEGIES } from './strategies';

interface Year {
  arr: number;
  equity: number;
  cash: number;
  quality: number;
  rival: number;
  safety: number;
  incidents: number;
  world: number;
}

interface Run {
  years: Year[];
  /** Year the run went under, or undefined. */
  failed?: number;
  peakYear: number;
  /** Share of ARR lost between the peak and the end of the run. */
  fall: number;
  /** The same by the end of year 8. */
  fallBy8: number;
  /** Year-ends spent with the best model of any lab. */
  yearsLeading: number;
  /** How the race ended, if it did: year, who, and whether it was a safe crossing. */
  race?: { year: number; you: boolean; nobody: boolean; safe: boolean; mode?: string };
  /** Year each milestone was passed. */
  milestones: number[];
  /** Jailbreaks, lawsuits, leaks and regulator cases over the run, up to the finish of the race. */
  disasters: number;
  /** Year of the first buyout offer. */
  offer?: number;
}

/** Cases a careful lab sees less of. */
const DISASTERS = new Set([
  'JAILBREAK',
  'HALLUCINATION_SUIT',
  'WEIGHTS_LEAK',
  'REGULATOR_LETTER',
  'REGULATOR_AUDIT',
  'RECAP_OFFER',
]);

function play(name: string, seed: number, years: number): Run {
  const strategy = STRATEGIES[name];
  if (!strategy) throw new Error(`Unknown strategy ${name}`);
  const state = newGame({ seed, cityId: 'cal', difficulty: 'normal' });
  strategy.setup(state);
  const out: Year[] = [];
  let failed: number | undefined;
  const seen = new Set<string>();
  let offer: number | undefined;
  let disasters = 0;
  let incidents = 0;
  for (let w = 1; w <= years * 52; w++) {
    advanceWeeks(state, 1);
    for (const i of state.incidents.active) {
      if (seen.has(i.id)) continue;
      seen.add(i.id);
      if (DISASTERS.has(i.type) && !state.race.over) disasters += 1;
      if (i.type === 'BUYOUT_OFFER') offer ??= w / 52;
      incidents += 1;
    }
    strategy.weekly(state);
    if (state.flags.gameOver && failed === undefined) failed = Math.ceil(w / 52);
    if (w % 52 !== 0) continue;
    out.push({
      arr: failed ? 0 : companyArr(state),
      equity: balanceSheet(state).equity,
      cash: state.company.cash,
      quality: modelQuality(activeModel(state)),
      rival: bestRivalModel(state) ?? 0,
      safety: state.company.safetyRatio,
      incidents,
      world: worldRisk(state),
    });
    incidents = 0;
  }
  const arr = out.map((y) => y.arr);
  const peak = Math.max(...arr);
  return {
    years: out,
    failed,
    peakYear: arr.indexOf(peak) + 1,
    fallBy8: peak > 0 ? 1 - (arr[7] ?? arr.at(-1)!) / peak : 0,
    fall: peak > 0 ? 1 - arr.at(-1)! / peak : 0,
    yearsLeading: out.filter((y) => y.quality >= y.rival).length,
    race: state.race.over && {
      year: state.race.over.week / 52,
      you: state.race.over.by === 'you',
      nobody: state.race.over.by === 'nobody',
      safe: state.race.over.safe,
      mode: state.race.over.mode,
    },
    offer,
    disasters,
    milestones: Object.values(state.race.milestones ?? {}).map((m) => m.week / 52),
  };
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
};
const M = (x: number) => `$${(x / 1e6).toFixed(1)}M`;
const P = (x: number) => `${(x * 100).toFixed(0)}%`;

/** "The Threshold: you 14 of 20 (median year 11.8, 12 safely), a rival 6 (median year 14.2)." */
function raceLine(runs: Run[]): string {
  const side = (you: boolean) => {
    const won = runs.filter((r) => r.race && !r.race.nobody && r.race.you === you);
    const when = won.length
      ? `median year ${median(won.map((r) => r.race!.year)).toFixed(1)}, `
      : '';
    return `${won.length} (${when}${won.filter((r) => r.race!.safe).length} safely)`;
  };
  const passed = [0, 1, 2].map((i) => {
    const at = runs.flatMap((r) => r.milestones[i] ?? []);
    return at.length ? median(at).toFixed(1) : 'never';
  });
  const offers = runs.flatMap((r) => r.offer ?? []);
  const offered = `${offers.length} of ${runs.length}${offers.length ? ` (median year ${median(offers).toFixed(1)}, ${offers.filter((y) => y <= 10).length} by year 10)` : ''}`;
  const stopped = runs.filter((r) => r.race?.nobody).length;
  return `Threshold: you ${side(true)}, a rival ${side(false)}, stopped by governments ${stopped}. Milestones in years ${passed.join(', ')}. Buyout offers: ${offered}. Disasters: ${median(runs.map((r) => r.disasters))}.`;
}

function report(name: string, runs: Run[], years: number): string {
  const lines = [`#### ${name}`, ''];
  lines.push(
    '| Year | ARR | Equity | Cash | Model | Best rival | Safety | World risk | Incidents |',
  );
  lines.push('| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
  for (let y = 0; y < years; y++) {
    const at = (f: (r: Year) => number) => median(runs.map((r) => f(r.years[y]!)));
    const cells = [
      M(at((r) => r.arr)),
      M(at((r) => r.equity)),
      M(at((r) => r.cash)),
      at((r) => r.quality).toFixed(1),
      at((r) => r.rival).toFixed(1),
      P(at((r) => r.safety)),
      P(at((r) => r.world)),
      at((r) => r.incidents).toFixed(1),
    ];
    lines.push(`| ${y + 1} | ${cells.join(' | ')} |`);
  }
  const failed = runs.filter((r) => r.failed !== undefined);
  const when = failed.length ? ` (median year ${median(failed.map((r) => r.failed!))})` : '';
  const peak = median(runs.map((r) => r.peakYear));
  const fall = P(median(runs.map((r) => r.fall)));
  const led = median(runs.map((r) => r.yearsLeading));
  lines.push(
    '',
    `Bankrupt: ${failed.length} of ${runs.length}${when}. ARR peaks in year ${peak} and ends ${fall} below the peak (${P(median(runs.map((r) => r.fallBy8)))} by year 8). Year-ends with the best model: ${led} of ${years}.`,
    '',
    raceLine(runs),
    '',
  );
  return lines.join('\n');
}

const [names = 'steady', seeds = '1-20', span = '15'] = process.argv.slice(2);
const [from = 1, to = from] = seeds.split('-').map(Number);
for (const name of names.split(',')) {
  const runs: Run[] = [];
  for (let seed = from; seed <= to; seed++) runs.push(play(name, seed, Number(span)));
  console.log(report(name, runs, Number(span)));
}
