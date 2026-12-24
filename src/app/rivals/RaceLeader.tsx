// A rival leader's face, style and mood (race update R2, SCREENS §15): the
// same small line on the leaderboard and the rival HQ panel.
import { avatarFromSeed } from '../../art/portraits';
import { RACE_STYLE_NAMES } from '../../data/raceStyles';
import { RACE } from '../../config/balance';
import type { GameState, RivalBank } from '../../sim/state';
import { Portrait } from '../components';

export const leaderAvatar = (r: RivalBank) => avatarFromSeed(`${r.id}:${r.ceo}`);

/** "Reckless", "Careful"…, or '' before the lab has a style. */
export const styleName = (r: RivalBank): string =>
  r.race ? RACE_STYLE_NAMES[r.race.style].name : '';

/** How they feel about you, or '' when there is nothing to say. */
export function moodText(s: GameState, r: RivalBank): string {
  const race = r.race;
  if (!race) return '';
  const truce = (race.truceUntil ?? -1) - s.clock.week;
  if (truce > 0) return `truce, ${truce} week${truce === 1 ? '' : 's'} left`;
  if (race.regard <= RACE.grudgeFrom) return 'holds a grudge';
  return race.regard >= -RACE.grudgeFrom ? 'friendly' : '';
}

export function LeaderPortrait(p: { rival: RivalBank; size: number }) {
  return <Portrait avatar={leaderAvatar(p.rival)} size={p.size} />;
}
