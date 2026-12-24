// Shares a daily result as a few lines of text.
import { shareText } from '../../sim/daily';
import { toast } from '../store';
import { loadLog, scoreText, todayKey } from './log';

/** The share sheet where there is one, else the clipboard. */
export function ShareButton(p: { day: string; name: string; score: number }) {
  const share = async () => {
    const text = shareText(loadLog(), p.day, p.name, scoreText('arr', p.score));
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        toast('Result copied.', 'good');
      }
    } catch (e) {
      // Closing the share sheet is not a failure.
      if ((e as Error).name !== 'AbortError') toast('Could not share from this browser.', 'bad');
    }
  };
  return (
    <button type="button" class="btn btn-primary" onClick={() => void share()}>
      {p.day === todayKey() ? "Share today's result" : 'Share result'}
    </button>
  );
}
