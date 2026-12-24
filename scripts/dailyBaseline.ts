// Checks the daily challenge's medals (SIMULATION §27): plays a run of days with
// the scripted players and prints the ARR each reaches and the medals it wins.
//   npx tsx scripts/dailyBaseline.ts 16
import { SCENARIO_IDS } from '../src/sim/scenarioTypes';
import { DAILY } from '../src/config/balance';
import { shiftDay } from '../src/sim/daily';
import { advanceWeeks } from '../src/sim/engine';
import { newDailyGame } from '../src/sim/scenarios';
import { STRATEGIES } from './strategies';

const days = Number(process.argv[2] ?? 16);
for (const id of SCENARIO_IDS)
  for (const name of ['idle', 'steady', 'aggressive']) {
    const scores: string[] = [];
    for (let i = 0; i < days; i++) {
      const state = newDailyGame(shiftDay(DAILY.firstDay, i), 'baseline');
      if (state.scenario!.id !== id) continue;
      // The rescue already has its office.
      if (id !== 'rescue') STRATEGIES[name]!.setup(state);
      while (!state.scenario!.result) {
        advanceWeeks(state, 1);
        STRATEGIES[name]!.weekly(state);
      }
      const { score, medal } = state.scenario!.result;
      scores.push(`${(score / 1e6).toFixed(1)}M${'*'.repeat(medal)}`);
    }
    console.log(id.padEnd(10), name.padEnd(11), scores.join('  '));
  }
