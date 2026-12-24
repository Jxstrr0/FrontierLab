// The shelf of endings on the title screen (race update R5, SCREENS §1): six
// small plates, the found ones engraved and the rest blank with a hint. Opens
// from one quiet button, and only once an ending has been found.
import { useState } from 'preact/hooks';
import { ENDING_ORDER, ENDINGS } from '../../data/endings';
import { storedEndings } from '../../sim/save/endingsStore';
import { Sheet } from '../components';
import { EndingArt } from './EndingArt';
import './endings.css';

export function EndingsShelf(p: { class?: string }) {
  const [open, setOpen] = useState(false);
  const found = storedEndings();
  if (found.length === 0) return null;
  return (
    <>
      <button type="button" class={p.class} onClick={() => setOpen(true)}>
        Endings · {found.length} of {ENDING_ORDER.length}
      </button>
      {open && (
        <Sheet title="Endings" onClose={() => setOpen(false)}>
          <ul class="ending-shelf">
            {ENDING_ORDER.map((id) => {
              const e = ENDINGS[id];
              const have = found.includes(id);
              return (
                <li class={have ? 'is-found' : ''}>
                  <div class="ending-plate">{have ? <EndingArt id={id} /> : <span>?</span>}</div>
                  <strong>{have ? e.name : 'Not found yet'}</strong>
                  <span class="muted small">{have ? e.line : e.hint}</span>
                </li>
              );
            })}
          </ul>
          <p class="muted small">Kept on this device only.</p>
        </Sheet>
      )}
    </>
  );
}
