// Saves (SCREENS §26), in three parts like every Longlight game's save screen:
// On this phone (the autosave and three manual slots), Backup code (save codes
// and backup files) and Cloud backup. From the title it loads and deletes; in
// game it can also save over a slot. Anything that would lose progress asks first.
import { useEffect, useState } from 'preact/hooks';
import type { GameState } from '../../sim/state';
import { Confirm, Panel, SectionTitle } from '../components';
import { track } from '../analytics';
import { startLoop } from '../loop';
import { saveToSlot } from '../../sim/save/saveSlot';
import { allSlotMeta, deleteSlot, loadFromSlot, SLOTS, type SlotId } from '../saves';
import { closePanel, peekGame, screen, setGame, toast } from '../store';
import '../settings/standalone.css';
import { CloudBackup } from './CloudBackup';
import { CodeTransfer, StorageStatus } from './CodeTransfer';
import { savesBack, savesPart } from './savesNav';
import { SlotCard } from './SlotCard';
import './saves.css';

const SLOT_LABEL: Record<SlotId, string> = {
  auto: 'Autosave',
  '1': 'Slot 1',
  '2': 'Slot 2',
  '3': 'Slot 3',
};

type Pending =
  | { kind: 'overwrite'; slot: SlotId }
  | { kind: 'delete'; slot: SlotId }
  | { kind: 'replace'; state: GameState; what: string; after?: () => void };

export function SavesScreen(p: { inGame?: boolean }) {
  const inGame = p.inGame === true;
  const [, setVersion] = useState(0);
  const [pending, setPending] = useState<Pending | null>(null);
  const metas = allSlotMeta();
  const currency = peekGame()?.settings.currency ?? '$';
  const refresh = () => setVersion((v) => v + 1);
  // Opened from a row on Settings' Saves card: start at that part.
  useEffect(() => {
    const part = savesPart.value;
    savesPart.value = null;
    if (part && part !== 'phone')
      document.getElementById(`saves-${part}`)?.scrollIntoView({ block: 'start' });
  }, []);
  const leave = () => {
    screen.value = savesBack.value;
    savesBack.value = 'title';
  };

  /** Makes `state` the running game and opens the game screen. */
  const play = (state: GameState) => {
    setGame(state);
    screen.value = 'game';
    // The loop keeps running while the game screen stays up, so restart it
    // against the new game.
    if (inGame) startLoop();
    // From the title, a loaded or restored game is the way into play.
    else track('game_started', { how: 'load', first: false });
  };
  /** Loading from the title is safe; in game it replaces unsaved progress. */
  const replaceWith = (state: GameState, what: string, after?: () => void) => {
    if (inGame) setPending({ kind: 'replace', state, what, after });
    else {
      play(state);
      after?.();
    }
  };

  const saveHere = async (slot: SlotId) => {
    const game = peekGame();
    if (!game) return;
    const err = await saveToSlot(slot, game);
    if (err) toast(err, 'bad');
    else toast(`Saved to ${SLOT_LABEL[slot].toLowerCase()}.`, 'good');
    refresh();
  };
  const load = async (slot: SlotId) => {
    try {
      replaceWith(await loadFromSlot(slot), SLOT_LABEL[slot].toLowerCase());
    } catch (e) {
      toast((e as Error).message, 'bad');
    }
  };

  const confirm = () => {
    const c = pending;
    setPending(null);
    if (!c) return;
    if (c.kind === 'overwrite') void saveHere(c.slot);
    else if (c.kind === 'delete') void deleteSlot(c.slot).then(refresh);
    else {
      play(c.state);
      c.after?.();
    }
  };

  return (
    <div class={inGame ? undefined : 'standalone'}>
      <Panel
        title={inGame ? 'Save game' : 'Load game'}
        subtitle={inGame ? undefined : 'Pick up where you left off'}
        onClose={inGame ? closePanel : leave}
      >
        <div class="saves">
          <SectionTitle>On this phone</SectionTitle>
          <StorageStatus />
          <SlotCard
            label={SLOT_LABEL.auto}
            meta={metas.auto}
            currency={currency}
            canSave={false}
            onSave={() => undefined}
            onLoad={() => load('auto')}
            onDelete={() => setPending({ kind: 'delete', slot: 'auto' })}
          />
          {SLOTS.filter((s) => s !== 'auto').map((slot) => (
            <SlotCard
              key={slot}
              label={SLOT_LABEL[slot]}
              meta={metas[slot]}
              currency={currency}
              canSave={inGame}
              onSave={() =>
                metas[slot] ? setPending({ kind: 'overwrite', slot }) : saveHere(slot)
              }
              onLoad={() => load(slot)}
              onDelete={() => setPending({ kind: 'delete', slot })}
            />
          ))}
          <div id="saves-code" class="saves-anchor" />
          <CodeTransfer inGame={inGame} onLoad={(state) => replaceWith(state, 'the save code')} />
          <div id="saves-cloud" class="saves-anchor" />
          <CloudBackup onLoad={(state, after) => replaceWith(state, 'the cloud copy', after)} />
        </div>
      </Panel>

      {pending?.kind === 'overwrite' && (
        <Confirm
          title="Save over this slot?"
          body={`${SLOT_LABEL[pending.slot]} already holds ${metas[pending.slot]?.bankName ?? 'a game'}. Saving replaces it.`}
          confirmLabel="Save over it"
          onConfirm={confirm}
          onCancel={() => setPending(null)}
        />
      )}
      {pending?.kind === 'delete' && (
        <Confirm
          title="Delete this save?"
          body={`${SLOT_LABEL[pending.slot]} (${metas[pending.slot]?.bankName ?? 'empty'}) will be gone for good.`}
          confirmLabel="Delete"
          danger
          onConfirm={confirm}
          onCancel={() => setPending(null)}
        />
      )}
      {pending?.kind === 'replace' && (
        <Confirm
          title="Replace your current game?"
          body={`Loading ${pending.what} swaps out the game you're playing. Anything since your last save is lost.`}
          confirmLabel="Load it"
          danger
          onConfirm={confirm}
          onCancel={() => setPending(null)}
        />
      )}
    </div>
  );
}
