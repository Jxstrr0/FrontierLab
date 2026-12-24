// Menu sheet (SCREENS §0.3): every screen that isn't on the map, from Company
// and HQ to Portfolio, Milestones, Settings, Save game and Exit to title.
// In the layout every Longlight game shares (owner's call, 2026-12-08): Resume
// first, a Sound switch, then Saves and Settings, then the company's screens,
// and Exit to title last.
import { Sheet, Toggle } from '../components';
import { setSettings } from '../../sim/commands';
import { play, unlockAudio } from '../sound/sound';
import { stopLoop } from '../loop';
import { isDaily, saveCurrent } from '../replay/replay';
import { act, modal, openPanel, peekGame, rev, screen, setGame, sheet, toast } from '../store';

export function MenuSheet() {
  void rev.value;
  const game = peekGame();
  const close = () => (sheet.value = null);
  const exit = async () => {
    const s = peekGame();
    stopLoop();
    if (s) {
      // Wait for the save so the title's Continue card shows it.
      const err = await saveCurrent(s);
      if (err) toast(err, 'bad');
    }
    setGame(null);
    screen.value = 'title';
  };
  const items: { label: string; onClick: () => void }[] = [
    { label: 'Company', onClick: () => openPanel({ type: 'company' }) },
    // Opens your HQ, or explains how to lease an office when you have none.
    { label: 'HQ', onClick: () => openPanel({ type: 'hq' }) },
    { label: 'The race', onClick: () => openPanel({ type: 'race' }) },
    { label: 'Sales offices', onClick: () => openPanel({ type: 'branches' }) },
    { label: 'Personal wealth', onClick: () => openPanel({ type: 'wealth' }) },
    { label: 'The Inference', onClick: () => openPanel({ type: 'ledger' }) },
  ];
  const top: { label: string; onClick: () => void }[] = [
    ...(game?.scenario
      ? [
          {
            label: isDaily(game) ? "Today's goal" : 'Scenario goal',
            onClick: () => {
              close();
              modal.value = { type: 'scenario' };
            },
          },
        ]
      : []),
    // A daily run saves itself, away from the career slots.
    ...(game && isDaily(game)
      ? []
      : [{ label: 'Save game', onClick: () => openPanel({ type: 'saves' }) }]),
    { label: 'Settings', onClick: () => openPanel({ type: 'settings' }) },
  ];
  return (
    <Sheet title="Menu" onClose={close}>
      <button type="button" class="btn btn-primary btn-block menu-resume" onClick={close}>
        Resume
      </button>
      {game && (
        <Toggle
          label="Sound"
          checked={game.settings.sound}
          onChange={(sound) => {
            act(setSettings, { sound });
            // Inside the tap, so iOS lets audio start; a clink confirms it works.
            if (sound) {
              unlockAudio();
              play('coin');
            }
          }}
        />
      )}
      <nav class="menu-list menu-top">
        {top.map((it) => (
          <button
            type="button"
            class="menu-item"
            data-tutorial={`menu-${it.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}
            onClick={it.onClick}
          >
            {it.label}
          </button>
        ))}
      </nav>
      <nav class="menu-list">
        {items.map((it) => (
          <button
            type="button"
            class="menu-item"
            data-tutorial={`menu-${it.label.toLowerCase().replace(/[^a-z]+/g, '-')}`}
            onClick={it.onClick}
          >
            {it.label}
          </button>
        ))}
      </nav>
      <button type="button" class="btn btn-secondary btn-block menu-exit" onClick={exit}>
        Exit to title
      </button>
    </Sheet>
  );
}
