// Incident modal (SCREENS §22): "Incident" with the case's scope, the advisor
// telling the story, a "Case 1 of N" pager, two or three choices with their cost
// and effect, and for branch cases a link to hand them to the branch manager.
import { useEffect, useRef, useState } from 'preact/hooks';
import { avatarFromSeed } from '../../art/portraits';
import { INCIDENT_SPECS } from '../../data/incidents';
import { RACE_SPECS } from '../../data/incidentsRace';
import { trainingEventOf } from '../../data/incidentsTraining';
import * as cmd from '../../sim/commands';
import { optionBlocker, troublesDelegated } from '../../sim/incidents';
import type { GameState, Incident } from '../../sim/state';
import { LabMedallion, Modal, Portrait } from '../components';
import { gameDate, localizeMoney, money } from '../format/format';
import { LossCurve } from '../hq/products/LossCurve';
import { leaderAvatar } from '../rivals/RaceLeader';
import { showGameOver } from '../loop';
import { act, modal, openPanel, toast, useGame } from '../store';
import './incidents.css';

/** A case takes no answer for this long after it comes up. */
const SETTLE_MS = 400;

export function IncidentModal() {
  const s = useGame();
  const cases = s.incidents.active;
  const [index, setIndex] = useState(0);
  const shown = useRef({ id: '', at: 0 });
  const close = () => (modal.value = null);
  // Every case closed (a deadline, say): nothing left to show.
  useEffect(() => {
    if (cases.length === 0) close();
  }, [cases.length]);
  if (cases.length === 0) return null;
  const i = Math.min(index, cases.length - 1);
  const inc = cases[i]!;
  const spec = INCIDENT_SPECS[inc.type];
  const run = trainingEventOf(inc.type) ? s.training.run : undefined;
  const title = String(inc.data.title ?? spec?.title ?? inc.type);
  const where = scopeLabel(s, inc);

  if (shown.current.id !== inc.id) shown.current = { id: inc.id, at: performance.now() };

  const choose = (optionId: string) => {
    // The second tap of a double tap would answer the next case, unread.
    if (performance.now() - shown.current.at < SETTLE_MS) return;
    const r = act(cmd.resolveIncident, inc.id, optionId);
    if (!r.ok) return;
    const label = inc.options.find((o) => o.id === optionId)?.label ?? '';
    toast(r.outcome ?? `${spec?.title ?? 'Case'}: ${label}.`, r.outcome ? 'info' : 'good');
    if (s.flags.gameOver) showGameOver(s);
    else if (s.incidents.active.length === 0) close();
  };

  return (
    <Modal
      title={run ? 'Training run' : raceCaller(s, inc) ? 'A rival calls' : 'Incident'}
      class="incident-modal"
      onClose={close}
      icon={<LabMedallion meta={s.meta} size={30} />}
      footer={
        inc.scopeKind === 'branch' ? (
          <button
            type="button"
            class="inc-delegate"
            onClick={() => {
              close();
              openPanel({ type: 'branch', branchId: inc.scope, tab: 'service' });
            }}
          >
            Your manager can handle these
          </button>
        ) : undefined
      }
    >
      <div class="inc-bar">
        <span class="inc-scope">{where}</span>
        <Pager i={i} n={cases.length} onPage={setIndex} />
      </div>
      <section class="inc-case" aria-live="polite">
        <div class="inc-teller">
          <Portrait avatar={tellerAvatar(s, inc)} size={44} />
          <div>
            <h3 class="inc-title">{title}</h3>
            <div class="inc-teller-name">{tellerName(s, inc)}</div>
          </div>
        </div>
        <p class="inc-text">{String(inc.data.text ?? '')}</p>
        {run && <LossCurve run={run} short />}
      </section>
      <div class="inc-options">
        {inc.options.map((o) => {
          const blocked = optionBlocker(s, inc, o.id);
          return (
            <button
              type="button"
              key={o.id}
              class="inc-option"
              disabled={!!blocked}
              aria-describedby={`inc-${inc.id}-${o.id}`}
              onClick={() => choose(o.id)}
            >
              <span class="inc-option-head">
                <span class="inc-option-label">{o.label}</span>
                {!spec?.info && !spec?.hideCosts && (
                  <span class="inc-option-cost">
                    {o.cost > 0 ? money(o.cost, s.settings.currency) : 'No cost'}
                  </span>
                )}
              </span>
              <span class="inc-option-effect" id={`inc-${inc.id}-${o.id}`}>
                {localizeMoney(blocked ?? o.effect, s.settings.currency)}
              </span>
            </button>
          );
        })}
      </div>
      {!spec?.info && (
        <p class="inc-deadline">
          Decide by {gameDate(s.meta.startDate, inc.deadlineWeek * 7)}, or we go with “
          {inc.options.find((o) => o.id === spec?.worst)?.label}”.
        </p>
      )}
    </Modal>
  );
}

function Pager(p: { i: number; n: number; onPage: (i: number) => void }) {
  return (
    <span class="inc-pager">
      {p.n > 1 && (
        <button
          type="button"
          class="inc-page"
          aria-label="Previous case"
          disabled={p.i === 0}
          onClick={() => p.onPage(p.i - 1)}
        >
          ‹
        </button>
      )}
      <span class="inc-count">
        Case {p.i + 1} of {p.n}
      </span>
      {p.n > 1 && (
        <button
          type="button"
          class="inc-page"
          aria-label="Next case"
          disabled={p.i >= p.n - 1}
          onClick={() => p.onPage(p.i + 1)}
        >
          ›
        </button>
      )}
    </span>
  );
}

function scopeLabel(s: GameState, inc: Incident): string {
  if (inc.scopeKind === 'branch') return s.branches[inc.scope]?.name ?? 'A sales office';
  if (inc.scopeKind === 'city') return String(inc.data.city ?? inc.scope);
  return s.meta.bankName;
}

/** The rival leader putting a race question to you (race R2), if this is one. */
const raceCaller = (s: GameState, inc: Incident) =>
  inc.type in RACE_SPECS || inc.type === 'BUYOUT_OFFER'
    ? s.rivals[String(inc.data.rivalId)]
    : undefined;

function tellerName(s: GameState, inc: Incident): string {
  const caller = raceCaller(s, inc);
  if (caller) return `${caller.ceo}, ${caller.name}`;
  if (trainingEventOf(inc.type))
    return s.executives.seats.cpo?.name ?? String(inc.data.researcher ?? 'Head of training');
  if (inc.scopeKind !== 'branch') return 'Your chief of staff';
  const b = s.branches[inc.scope];
  const mgr = b?.managerId ? s.people.managers[b.managerId] : undefined;
  if (!mgr) return 'Office lead';
  return troublesDelegated(s, inc.scope) ? `${mgr.name}, office manager` : mgr.name;
}

/** The speaker's portrait: the branch manager's own, otherwise one drawn from the role. */
function tellerAvatar(s: GameState, inc: Incident) {
  const caller = raceCaller(s, inc);
  if (caller) return leaderAvatar(caller);
  const b = inc.scopeKind === 'branch' ? s.branches[inc.scope] : undefined;
  const mgr = b?.managerId ? s.people.managers[b.managerId] : undefined;
  return mgr?.portrait ?? avatarFromSeed(`${tellerName(s, inc)}:${inc.scope}`);
}
