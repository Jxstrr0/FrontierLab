// Title screen (docs/SCREENS.md §1, docs/COVER_SCREEN.md): the "Living skyline"
// cover (an engraved map of your current city, or a different city each launch
// for a new player), the wordmark and tagline, the main menu, and a footer with
// the version and a "Check for updates" button (handy for the home-screen app
// on iPhone). Two columns on wide screens. A small, dismissible banner nudges a
// player with real progress to save a backup file (saves/backupReminder.ts).
//
// One start screen layout in every Longlight game (owner's call, 2026-12-08;
// each keeps its own look): one big Continue (or New game on a first visit),
// this game's extras, then the row every game shares, Saves (a dot for how
// safe the game is, the Settings Saves card's count), Settings and Help, in
// that order, and the studio foot. Frontier Lab is hidden, so no Supporter line.
import { useMemo, useState } from 'preact/hooks';
import { CITIES, START_CITIES } from '../../data/cities';
import { COVER_DOTS } from '../../config/cover';
import { latestSlot, loadCoverIndex, loadFromSlot, saveCoverIndex } from '../saves';
import { screen, setGame, toast } from '../store';
import { ToastHost } from '../components';
import { openCredits } from '../credits/openCredits';
import { checkForUpdate } from '../pwa/register';
import { BACKUP_REMINDER_TEXT, takeBackupReminder } from '../saves/backupReminder';
import { nextCoverIndex, pickCoverCity, type CoverChoice } from './coverCity';
import { CoverSkyline } from './CoverSkyline';
import { savePlaces } from '../settings/SavesCard';
import { savesBack, savesPart } from '../saves/savesNav';
import { loadTutorialSeen, saveTutorialSeen } from '../saves';
import { track } from '../analytics';
import './title.css';

// The Longlight maple leaf (24 by 24), the same drawing in every Longlight game and on longlight.games.
const MAPLE_LEAF =
  'm11.46 24 0.27-5.14a0.57 0.57 0 0 0-0.66-0.58l-5.12 0.9 0.69-1.91a0.39 0.39 0 0 0-0.12-0.43l-5.6-4.54 1.26-0.59a0.39 0.39 0 0 0 0.2-0.47l-1.11-3.41 3.23 0.68a0.39 0.39 0 0 0 0.43-0.23l0.63-1.47 2.52 2.7a0.39 0.39 0 0 0 0.66-0.34l-1.21-6.27 1.95 1.13a0.39 0.39 0 0 0 0.54-0.16l1.98-3.88 1.98 3.88a0.39 0.39 0 0 0 0.54 0.16l1.95-1.13-1.21 6.27a0.39 0.39 0 0 0 0.66 0.34l2.52-2.7 0.63 1.47a0.39 0.39 0 0 0 0.43 0.23l3.23-0.68-1.11 3.41a0.39 0.39 0 0 0 0.2 0.47l1.26 0.59-5.6 4.54a0.39 0.39 0 0 0-0.12 0.43l0.69 1.91-5.12-0.9a0.57 0.57 0 0 0-0.66 0.58l0.27 5.14z';

/** The rotation city for this launch: read once per page load, and the next one stored. */
let launchIndex: number | null = null;
function coverIndexThisLaunch(): number {
  if (launchIndex === null) {
    launchIndex = loadCoverIndex();
    saveCoverIndex(nextCoverIndex(launchIndex, START_CITIES.length));
  }
  return launchIndex;
}

export function TitleScreen() {
  const latest = latestSlot();
  const choice = useMemo(() => pickCoverCity(latest, coverIndexThisLaunch(), START_CITIES), []);
  const [remind, setRemind] = useState(() => takeBackupReminder(latest?.day ?? null));
  const [help, setHelp] = useState(false);
  const places = savePlaces();
  const openSaves = () => {
    savesPart.value = 'phone';
    savesBack.value = 'title';
    screen.value = 'saves';
  };
  const resume = async () => {
    if (!latest) return;
    try {
      setGame(await loadFromSlot(latest.slot));
      screen.value = 'game';
      track('game_started', { how: 'continue', first: false });
    } catch (e) {
      toast((e as Error).message, 'bad');
    }
  };
  return (
    <main class="title">
      <section class="title-cover">
        <CoverSkyline choice={choice} />
        <div class="title-caption">
          <Caption choice={choice} />
          <span class="title-dots" aria-hidden="true">
            {Array.from({ length: COVER_DOTS }, (_, i) => (
              <span class={i === 0 ? 'on' : undefined} />
            ))}
          </span>
        </div>
      </section>

      <div class="title-side">
        <div class="title-words">
          <h1 class="title-wordmark">Frontier Lab</h1>
          <p class="title-tagline">Found a lab. Build an empire.</p>
        </div>

        <nav class="title-menu" aria-label="Main menu">
          {latest ? (
            <button class="btn btn-primary title-main title-big" type="button" onClick={resume}>
              <span>Continue</span>
              <small>
                {latest.bankName} · Day {latest.day}
              </small>
            </button>
          ) : (
            <button
              class="btn btn-primary title-main title-big"
              type="button"
              onClick={() => (screen.value = 'newgame')}
            >
              <span>New game</span>
              <small>Found your lab in a city of your choice</small>
            </button>
          )}
          <div class="title-row title-extras">
            {latest && (
              <button
                class="btn btn-secondary"
                type="button"
                onClick={() => (screen.value = 'newgame')}
              >
                New game
              </button>
            )}
            <button class="btn btn-secondary" type="button" onClick={() => openCredits('title')}>
              Credits
            </button>
          </div>
          <div class="title-shared">
            <button
              type="button"
              class="title-sharedbtn"
              aria-label={
                !latest
                  ? 'Saves'
                  : places > 1
                    ? `Saves, safe in ${places} places`
                    : 'Saves, only on this device'
              }
              onClick={openSaves}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 8h16v11H4z" />
                <path d="M5 8l2-3h10l2 3" />
                <path d="M10 12h4" />
              </svg>
              <span>Saves</span>
              {latest && (
                <span class={`title-dot ${places > 1 ? 'is-ok' : ''}`} aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              class="title-sharedbtn"
              onClick={() => (screen.value = 'settings')}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
                <circle cx="15" cy="7" r="2" />
                <circle cx="9" cy="17" r="2" />
              </svg>
              <span>Settings</span>
            </button>
            <button type="button" class="title-sharedbtn" onClick={() => setHelp(true)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M9.6 9.5a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2-2.4 3.6" />
                <circle cx="12" cy="17" r=".6" fill="currentColor" />
              </svg>
              <span>Help</span>
            </button>
          </div>
        </nav>

        {remind && (
          <aside class="title-backup" aria-label="Backup reminder">
            <p>{BACKUP_REMINDER_TEXT}</p>
            <div class="btn-row">
              <button
                type="button"
                class="btn btn-primary"
                onClick={() => (screen.value = 'saves')}
              >
                Back up
              </button>
              <button type="button" class="btn btn-secondary" onClick={() => setRemind(false)}>
                Not now
              </button>
            </div>
          </aside>
        )}

        <footer class="title-footer">
          <span>
            A Longlight Interactive game, made in Canada
            <svg class="title-leaf" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d={MAPLE_LEAF} />
            </svg>
            {' ·\u00a0'}v{__APP_VERSION__}
          </span>
          <UpdateButton />
        </footer>
      </div>
      {help && <HelpSheet onClose={() => setHelp(false)} />}
      <ToastHost />
    </main>
  );
}

/** "Now showing Saskatoon", or your bank and its city for a returning player. */
function Caption(p: { choice: CoverChoice }) {
  const city = CITIES[p.choice.cityId]?.name ?? '';
  const { bankName, brandInk, cover } = p.choice;
  if (!bankName) return <span class="title-now">Now showing {city}</span>;
  return (
    <span class="title-now">
      <span class="title-swatch" style={{ background: brandInk }} aria-hidden="true" />
      <span class="title-now-text">
        {bankName} · {cover ? city : `Now showing ${city}`}
      </span>
    </span>
  );
}

/** Help on the title: how a week runs, in four steps, and the tutorial switch for the next game. */
function HelpSheet(p: { onClose: () => void }) {
  const [seen, setSeen] = useState(loadTutorialSeen);
  return (
    <div class="title-help-scrim" onClick={(e) => e.target === e.currentTarget && p.onClose()}>
      <section class="title-help" role="dialog" aria-modal="true" aria-labelledby="title-help-h">
        <div class="title-help-head">
          <h2 id="title-help-h">How a week runs</h2>
          <button type="button" class="btn btn-secondary" onClick={p.onClose}>
            Close
          </button>
        </div>
        <ol class="title-help-steps">
          <li>
            <b>Read the week.</b> The weekly results and The Weekly Inference say what changed: a
            chip shortage, a rival's new model, a price war.
          </li>
          <li>
            <b>Act.</b> Set prices, staff and campaigns, bid on proposal requests, and buy or
            reserve compute.
          </li>
          <li>
            <b>Expand.</b> Open and grow sales offices, build data centers, hire, and move into new
            cities.
          </li>
          <li>
            <b>Grow up.</b> An HQ, safety and training runs, then investors, going public and the
            rich list. Run out of cash and the lab is done.
          </li>
        </ol>
        {seen ? (
          <button
            type="button"
            class="btn btn-secondary btn-block"
            onClick={() => {
              saveTutorialSeen(false);
              setSeen(false);
            }}
          >
            Show the tutorial in my next game
          </button>
        ) : (
          <p class="muted small">Your next new game starts with the tutorial.</p>
        )}
      </section>
    </div>
  );
}

/** Checks for a new version on demand; when one is found the page reloads into it. */
function UpdateButton() {
  const [busy, setBusy] = useState(false);
  const check = async () => {
    setBusy(true);
    const found = await checkForUpdate();
    if (found === 'updating') return; // the page is about to reload
    setBusy(false);
    if (found === 'latest') toast(`You have the latest version (v${__APP_VERSION__}).`, 'good');
    else toast('Couldn’t reach the site. Check your connection and try again.', 'bad');
  };
  return (
    <button type="button" class="title-update" disabled={busy} onClick={() => void check()}>
      {busy ? 'Checking…' : 'Check for updates'}
    </button>
  );
}
