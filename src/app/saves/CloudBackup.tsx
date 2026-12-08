// The Saves screen's Cloud backup section (src/app/saves/cloud.ts): the
// switch, this device's cloud code to copy, Back up now, and Restore from
// cloud with another device's code. A restored copy goes through importCode,
// with every check a pasted save code gets, and then the same "Replace your
// current game?" step as any load.
import { useEffect, useState } from 'preact/hooks';
import { importCode } from '../../sim/save/serialize';
import { showCloudCode } from '../../sim/save/cloudCode';
import type { GameState } from '../../sim/state';
import { SectionTitle, Segmented } from '../components';
import { keepSaves } from '../saves';
import { toast } from '../store';
import { cloud } from './cloud';

export function CloudBackup(p: {
  /** Loads a checked game; `after` runs once it is really loaded (after any confirm step). */
  onLoad: (state: GameState, after: () => void) => void;
}) {
  const [, setVersion] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);
  useEffect(() => {
    cloud.onChange = () => setVersion((v) => v + 1);
    return () => {
      cloud.onChange = null;
    };
  }, []);
  const c = cloud.state;

  const copy = async () => {
    if (!c.code) return;
    try {
      await navigator.clipboard.writeText(showCloudCode(c.code));
      toast('Cloud code copied.', 'good');
    } catch {
      toast('Select the code and copy it by hand.', 'info');
    }
  };
  const restore = async () => {
    setLooking(true);
    setError(null);
    const found = await cloud.find(text);
    setLooking(false);
    if (!found.ok) {
      setError(found.reason);
      return;
    }
    let state: GameState;
    try {
      state = importCode(found.code);
    } catch (e) {
      setError((e as Error).message);
      return;
    }
    keepSaves();
    const typed = text;
    p.onLoad(state, () => cloud.adopt(typed, found.savedAt, found.code));
  };

  return (
    <>
      <SectionTitle>Cloud backup</SectionTitle>
      <div class="stack transfer">
        <div class="cloud-head">
          <span class="small muted">Cloud backup</span>
          <span class="small cloud-status">{cloud.status()}</span>
        </div>
        <p class="small muted cloud-info">{cloud.info()}</p>
        <Segmented
          label="Cloud backup"
          value={c.on ? 'on' : 'off'}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
          onChange={(v) => cloud.setOn(v === 'on')}
        />
        {c.code && (
          <>
            <div class="small muted">Your cloud code</div>
            <div class="cloud-row">
              <input
                class="code-box cloud-code"
                readOnly
                value={showCloudCode(c.code)}
                aria-label="Your cloud code"
                onFocus={(e) => (e.target as HTMLInputElement).select()}
              />
              <button type="button" class="btn btn-secondary btn-small" onClick={copy}>
                Copy
              </button>
            </div>
          </>
        )}
        {c.on && (
          <button type="button" class="btn btn-secondary btn-block" onClick={() => cloud.now()}>
            Back up now
          </button>
        )}
      </div>
      <div class="stack transfer">
        <div class="small muted">Restore from cloud</div>
        <input
          class="code-box cloud-code"
          value={text}
          placeholder="K7QF-2MXP-9WCD-HT4R"
          aria-label="Cloud code from your other device"
          aria-invalid={error !== null}
          autocapitalize="characters"
          autocomplete="off"
          spellcheck={false}
          onInput={(e) => {
            setText((e.target as HTMLInputElement).value);
            setError(null);
          }}
        />
        {error && (
          <p class="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          class="btn btn-primary btn-block"
          disabled={!text.trim() || looking}
          onClick={() => void restore()}
        >
          {looking ? 'Looking…' : 'Restore from cloud'}
        </button>
      </div>
    </>
  );
}
