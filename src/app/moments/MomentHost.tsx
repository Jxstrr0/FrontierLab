// The big-moment card (SCREENS §21c): a rubber stamp comes down on a slip of
// paper in the middle of the map. A weekly moment holds the game for its beat
// and a tap anywhere ends it; one shown over an open panel never takes taps.
import { useEffect } from 'preact/hooks';
import { MOMENT_TEXT } from '../../data/moments';
import { beat } from '../store';
import { endMoment, moment, mountMoments } from './moments';
import './moments.css';

export function MomentHost() {
  useEffect(mountMoments, []);
  const m = moment.value;
  const held = beat.value;
  return (
    <div
      class={`moment-layer${m ? ` moment-${m.tone}` : ''}${held ? ' is-held' : ''}`}
      role="status"
      aria-live="assertive"
      onClick={held ? endMoment : undefined}
    >
      {m && (
        <div class="moment-card" key={m.id}>
          <span class="moment-stamp">{m.stamp}</span>
          <strong class="moment-title">{m.title}</strong>
          <span class="moment-line">{m.line}</span>
          {held && <span class="moment-skip">{MOMENT_TEXT.skip}</span>}
        </div>
      )}
    </div>
  );
}
