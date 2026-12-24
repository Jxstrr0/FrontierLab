// Checks the medals of the scenarios and the daily lab (SIMULATION §27): the
// scripted players play them out, and each line lists the scores they reach,
// worst first, with a star a medal ("x" went under).
//   npx tsx scripts/scenarioBaseline.ts daily 24          the first 24 days
//   npx tsx scripts/scenarioBaseline.ts career 8 rescue   8 seeds of one scenario
import { DAILY } from '../src/config/balance';
import { dailyLab, shiftDay } from '../src/sim/daily';
import { advanceWeeks } from '../src/sim/engine';
import { newDailyGame, newScenario } from '../src/sim/scenarios';
import { SCENARIO_IDS, type ScenarioId } from '../src/sim/scenarioTypes';
import type { GameState } from '../src/sim/state';
import { STRATEGIES } from './strategies';

const [mode = 'daily', count = '16', only] = process.argv.slice(2);

function starts(id: ScenarioId): (() => GameState)[] {
  const all = Array.from({ length: Number(count) }, (_, i) => i);
  if (mode === 'career')
    return all.map((i) => () => newScenario({ seed: i + 1, cityId: 'cal' }, id));
  return all
    .map((i) => shiftDay(DAILY.firstDay, i))
    .filter((day) => dailyLab(day).scenario === id)
    .map((day) => () => newDailyGame(day, 'baseline'));
}

for (const id of SCENARIO_IDS.filter((s) => !only || s === only))
  for (const name of ['idle', 'steady', 'aggressive']) {
    const strategy = STRATEGIES[name]!;
    const ends = starts(id).map((start) => {
      const state = start();
      // The rescue already has its office.
      if (id !== 'rescue') strategy.setup(state);
      while (!state.scenario!.result) {
        advanceWeeks(state, 1);
        strategy.weekly(state);
      }
      return { ...state.scenario!.result, under: !!state.flags.gameOver };
    });
    const text = ends
      .sort((a, b) => a.score - b.score)
      .map(({ score, medal, under }) => {
        const shown = Math.abs(score) > 1e4 ? `${(score / 1e6).toFixed(1)}M` : score.toFixed(1);
        return `${shown}${under ? 'x' : '*'.repeat(medal)}`;
      });
    console.log(id.padEnd(10), name.padEnd(11), text.join('  '));
  }
