// The Saves screen's Cloud backup section (src/app/saves/cloud.ts): the
// switch, this device's cloud code to copy, Back up now, and Restore from
// cloud with another device's code. A restored copy goes through importCode,
// with every check a pasted save code gets, and then the same "Replace your
// current game?" step as any load. While backup is paused because another device
// sent a different lab, both labs show here with a button to keep either one.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { importCode } from '../../sim/save/serialize';
import { showCloudCode } from '../../sim/save/cloudCode';
import type { GameState } from '../../sim/state';
import { Card, Confirm, LabMedallion, SectionTitle, Segmented } from '../components';
import { money } from '../format/format';
import { keepSaves, latestSlot, slotMetaFor, type SaveMeta } from '../saves';
import { peekGame, toast } from '../store';
import { cloud } from './cloud';
import { savedAgo } from './SlotCard';

/** The other device's copy as a slot card's facts, or why it can't be read here. */
function readThere(): { meta: SaveMeta; currency: string } | { problem: string } | null {
  const there = cloud.there;
  if (!there) return null;
  try {
    const s = importCode(there.code);
    const meta = { ...slotMetaFor('auto', s), savedAt: there.savedAt };
    return { meta, currency: s.settings.currency };
  } catch (e) {
    return { problem: (e as Error).message };
  }
}

/** One of the two labs to choose between. */
function LabCard(p: { label: string; meta: SaveMeta; currency: string; verb: string }) {
  return (
    <Card>
      <div class="slot-head">
        <LabMedallion meta={p.meta} size={44} />
        <div class="slot-titles">
          <div class="slot-label small muted">{p.label}</div>
          <div class="slot-name">{p.meta.bankName}</div>
        </div>
      </div>
      <div class="slot-facts small">
        <span>{p.meta.date}</span>
        <span>Cash {money(p.meta.cash, p.currency)}</span>
        {p.meta.savedAt > 0 && (
          <span class="muted">
            {p.verb} {savedAgo(p.meta.savedAt)}
          </span>
        )}
      </div>
    </Card>
  );
}

export function CloudBackup(p: {
  /** Loads a checked game; `after` runs once it is really loaded (after any confirm step). */
  onLoad: (state: GameState, after: () => void) => void;
}) {
  const [, setVersion] = useState(0);
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [looking, setLooking] = useState(false);
  const [asking, setAsking] = useState(false);
  useEffect(() => {
    cloud.onChange = () => setVersion((v) => v + 1);
    return () => {
      cloud.onChange = null;
    };
  }, []);
  const c = cloud.state;
  const paused = c.on && cloud.error === 'newer';
  const there = useMemo(readThere, [cloud.there]);
  const mine = latestSlot();

  const copy = async () => {
    if (!c.code) return;
    try {
      await navigator.clipboard.writeText(showCloudCode(c.code));
      toast('Cloud code copied.', 'good');
    } catch {
      toast('Select the code and copy it by hand.', 'info');
    }
  };
  const restore = async (typed: string) => {
    setLooking(true);
    setError(null);
    const found = await cloud.find(typed);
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
        {paused && there && (
          <>
            {'problem' in there ? (
              <p class="form-error">The other lab can't be opened here. {there.problem}</p>
            ) : (
              <LabCard label="In the cloud" verb="Sent" {...there} />
            )}
            {mine && (
              <LabCard
                label="On this phone"
                verb="Saved"
                meta={mine}
                currency={peekGame()?.settings.currency ?? '$'}
              />
            )}
            {error && (
              <p class="form-error" role="alert">
                {error}
              </p>
            )}
            <div class="btn-row">
              <button
                type="button"
                class="btn btn-secondary"
                disabled={looking || 'problem' in there}
                onClick={() => void restore(c.code ?? '')}
              >
                {looking ? 'Looking…' : 'Get that lab'}
              </button>
              <button type="button" class="btn btn-secondary" onClick={() => setAsking(true)}>
                Keep this one
              </button>
            </div>
          </>
        )}
        {c.on && !paused && (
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
        {error && !paused && (
          <p class="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          type="button"
          class="btn btn-primary btn-block"
          disabled={!text.trim() || looking}
          onClick={() => void restore(text)}
        >
          {looking ? 'Looking…' : 'Restore from cloud'}
        </button>
      </div>
      {asking && (
        <Confirm
          title="Keep this phone's lab?"
          body="It goes up to the cloud and replaces the lab your other device sent there."
          confirmLabel="Keep this one"
          danger
          onConfirm={() => {
            setAsking(false);
            cloud.keep();
          }}
          onCancel={() => setAsking(false)}
        />
      )}
    </>
  );
}
