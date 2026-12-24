// Words shared by the race panel and the HUD's chip (race update R3).
import type { Standing } from '../../sim/raceStanding';

const SUFFIX = ['th', 'st', 'nd', 'rd'];
/** 1 → "1st", 2 → "2nd", 11 → "11th". */
export function ordinal(n: number): string {
  const tens = n % 100;
  return `${n}${(tens < 11 || tens > 13) && SUFFIX[n % 10] ? SUFFIX[n % 10] : 'th'}`;
}

/** "2nd, 0.4 behind", "1st, 0.6 ahead", "1st, level". */
export function placeText(st: Standing): string {
  const gap = st.gap.toFixed(1);
  const how = gap === '0.0' ? 'level' : `${gap} ${st.place === 1 ? 'ahead' : 'behind'}`;
  return `${ordinal(st.place)}, ${how}`;
}
