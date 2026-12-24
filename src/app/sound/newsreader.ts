// The newsreader: plays a recorded line (data/newsreader.ts) through the game's
// audio, one at a time. Clips are fetched when first needed, so they never slow a
// load, and a missing one (offline) is simply silent.
import { signal } from '@preact/signals';
import { NEWS, type NewsId } from '../../data/newsreader';
import { audioContext, soundOn, unlockAudio } from './sound';

/** The line being read, or null. */
export const reading = signal<NewsId | null>(null);

/** The recordings are quieter than the game's stamp and bell, so they play at full level. */
const LEVEL = 1;
let source: AudioBufferSourceNode | null = null;
let turn = 0;

export function stopNews(): void {
  turn++;
  reading.value = null;
  const old = source;
  source = null;
  try {
    old?.stop();
  } catch {
    // It had already ended.
  }
}

/**
 * Reads a line, `delay` seconds from now, replacing any other. Follows the Sound
 * setting unless `asked` (a tap on the button, which can also unlock audio).
 */
export async function readNews(id: NewsId, delay = 0, asked = false): Promise<void> {
  stopNews();
  const mine = turn;
  const ctx = asked ? unlockAudio() : soundOn() ? audioContext() : null;
  if (!ctx) return;
  reading.value = id;
  try {
    const res = await fetch(`./voice/${NEWS[id].file}.mp3`);
    if (!res.ok) throw new Error(String(res.status));
    const clip = await ctx.decodeAudioData(await res.arrayBuffer());
    if (mine !== turn) return;
    const node = ctx.createBufferSource();
    const gain = ctx.createGain();
    gain.gain.value = LEVEL;
    node.buffer = clip;
    node.connect(gain).connect(ctx.destination);
    node.onended = () => {
      if (mine === turn) stopNews();
    };
    source = node;
    node.start(ctx.currentTime + delay);
  } catch {
    if (mine === turn) stopNews();
  }
}
