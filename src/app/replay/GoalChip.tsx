// The scenario's goal under your cash on the map (race update R6): where you
// stand and the weeks left. A tap opens the goal.
import { SCENARIO } from '../../config/balance';
import { MEDAL_NAME } from '../../data/scenarios';
import { scenarioStanding } from '../../sim/scenarioGoal';
import { modal, useGame } from '../store';

export function GoalChip() {
  const s = useGame();
  const sc = s.scenario;
  if (!sc || sc.result || s.flags.gameOver) return null;
  const left = sc.endWeek - s.clock.week;
  // A five-year goal keeps out of the way until it is close; a daily always shows.
  if (!sc.daily && left > SCENARIO.chipWeeks) return null;
  const { medal } = scenarioStanding(s, sc);
  const text = `${medal ? MEDAL_NAME[medal] : 'Goal'} · ${left} wk${left === 1 ? '' : 's'}`;
  return (
    <button
      type="button"
      class="hud-chip hud-race"
      aria-label={`Goal: ${medal ? `on ${MEDAL_NAME[medal].toLowerCase()}` : 'no medal yet'}, ${left} weeks left. Open the goal`}
      onClick={() => (modal.value = { type: 'scenario' })}
    >
      {text}
    </button>
  );
}
