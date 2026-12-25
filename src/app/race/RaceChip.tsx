// The race at a glance, under your cash on the map (race update R3, SCREENS
// §0.2): your place and the gap. Turns red while a rival is on its final run.
import { RACE_CHIP_FROM_WEEK } from '../../config/balance';
import { lag } from '../../sim/danger';
import { raceStanding } from '../../sim/raceStanding';
import { rivalOnFinal } from '../../sim/threshold';
import { openPanel, useGame } from '../store';
import { placeText } from './raceText';
import './race.css';

export function RaceChip() {
  const s = useGame();
  // The first weeks belong to opening an office.
  if (s.clock.week < RACE_CHIP_FROM_WEEK || s.flags.gameOver || s.race.over) return null;
  const text = placeText(raceStanding(s));
  const alarm = !!rivalOnFinal(s);
  const slipping = !alarm && lag(s) > 0;
  return (
    <button
      type="button"
      data-tutorial="hud-race"
      class={`hud-chip hud-race${alarm ? ' is-alarm' : slipping ? ' is-slipping' : ''}`}
      aria-label={`The race: ${text}${alarm ? '. A rival is on its final run' : slipping ? '. Falling behind is costing us customers' : ''}. Open the race`}
      onClick={() => openPanel({ type: 'race' })}
    >
      <span class="hud-cash">
        <span class="hud-cash-label">Race</span>
        <span>{text}</span>
      </span>
    </button>
  );
}
