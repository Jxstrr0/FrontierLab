// The big-moment card's state: which one is up, how long it stays, and the
// sound and buzz that go with it. A weekly moment holds the clock and keeps the
// results popup back for its beat (GameScreen's ModalHost waits for `beat`).
import { signal } from '@preact/signals';
import { MOMENT, type MomentText, type MomentTone } from '../../data/moments';
import { play, soundOn, type SoundName } from '../sound/sound';
import { beat, peekGame } from '../store';

export interface Moment extends MomentText {
  id: number;
}

export const moment = signal<Moment | null>(null);

const SOUND: Record<MomentTone, SoundName> = {
  good: 'chime',
  grand: 'bell',
  bad: 'alarm',
  over: 'fall',
};

/** Set while the card's host is on screen; without it (tests, title) nothing is held. */
let mounted = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let nextId = 1;

/** Shows the card. `hold` stops the clock and keeps popups back until it ends. False when it can't show. */
export function showMoment(m: MomentText, hold: boolean): boolean {
  if (!mounted) return false;
  clearTimeout(timer);
  moment.value = { tone: m.tone, stamp: m.stamp, title: m.title, line: m.line, id: nextId++ };
  beat.value = hold;
  play('stamp');
  play(SOUND[m.tone], 0.09);
  buzz(m.tone);
  timer = setTimeout(endMoment, MOMENT.ms[m.tone]);
  return true;
}

export function endMoment(): void {
  clearTimeout(timer);
  moment.value = null;
  beat.value = false;
}

/** MomentHost calls this as it mounts; returns the clean-up. */
export function mountMoments(): () => void {
  mounted = true;
  return () => {
    mounted = false;
    endMoment();
  };
}

/** A phone buzz, only with Sound on and motion not reduced. */
function buzz(tone: MomentTone): void {
  if (!soundOn() || peekGame()?.settings.reducedMotion) return;
  try {
    navigator.vibrate?.([...MOMENT.buzz[tone]]);
  } catch {
    // Some browsers refuse before the first tap; the card is enough.
  }
}
