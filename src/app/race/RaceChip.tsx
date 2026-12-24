// The race at a glance, under your cash on the map (race update R3, SCREENS
// §0.2): your place and the gap. Turns red while a rival is on its final run.
import { RACE_CHIP_FROM_WEEK } from '../../config/balance';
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
  return (
    <button
      type="button"
      class={`hud-chip hud-race${alarm ? ' is-alarm' : ''}`}
      aria-label={`The race: ${text}${alarm ? '. A rival is on its final run' : ''}. Open the race`}
      onClick={() => openPanel({ type: 'race' })}
    >
      {text}
    </button>
  );
}
