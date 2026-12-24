// The start screen's two ways to play again (race update R6): the daily lab and
// the scenarios, each opening a small sheet.
import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { DAILY, SCENARIO, WEEKS_PER_YEAR } from '../../config/balance';
import { CITIES } from '../../data/cities';
import { GOAL_TEXT, MEDAL_NAME, SCENARIOS } from '../../data/scenarios';
import { dailyLab, dailyNumber, dailyStreak } from '../../sim/daily';
import { SCENARIO_IDS } from '../../sim/scenarioTypes';
import { Confirm } from '../components';
import { randomSeed } from '../newgame/draft';
import { latestSlot } from '../saves';
import { toast } from '../store';
import { loadLog, scoreText, todayKey } from './log';
import { ShareButton } from './ShareButton';
import './replay.css';

/** The code that builds and runs a lab, fetched when it is needed. */
const runner = () => import('./replay');
const failed = () => toast('Could not load the lab. Check your connection and try again.', 'bad');

export function ReplayButtons() {
  const [open, setOpen] = useState<'daily' | 'scenarios' | null>(null);
  const today = todayKey();
  const n = dailyNumber(today);
  const log = loadLog();
  const streak = dailyStreak(log, today);
  const close = () => setOpen(null);
  return (
    <>
      <div class="title-row title-extras replay-row">
        <button
          class="btn btn-secondary"
          type="button"
          disabled={n < 1}
          onClick={() => setOpen('daily')}
        >
          <span>{n < 1 ? 'Daily lab' : `Daily lab #${n}`}</span>
          <small>
            {n < 1
              ? "Check your phone's date"
              : log.days[today]
                ? `Done: ${MEDAL_NAME[log.days[today].medal].toLowerCase()}`
                : streak > 0
                  ? `Streak ${streak}`
                  : 'About ten minutes'}
          </small>
        </button>
        <button class="btn btn-secondary" type="button" onClick={() => setOpen('scenarios')}>
          <span>Scenarios</span>
          <small>Four harder starts</small>
        </button>
      </div>
      {open === 'daily' && <DailySheet today={today} onClose={close} />}
      {open === 'scenarios' && <ScenarioSheet onClose={close} />}
    </>
  );
}

function TitleSheet(p: { title: string; onClose: () => void; children: ComponentChildren }) {
  return (
    <div class="title-help-scrim" onClick={(e) => e.target === e.currentTarget && p.onClose()}>
      <section class="title-help" role="dialog" aria-modal="true" aria-label={p.title}>
        <div class="title-help-head">
          <h2>{p.title}</h2>
          <button type="button" class="btn btn-secondary" onClick={p.onClose}>
            Close
          </button>
        </div>
        {p.children}
      </section>
    </div>
  );
}

function DailySheet(p: { today: string; onClose: () => void }) {
  const log = loadLog();
  const lab = dailyLab(p.today);
  const { name, blurb } = SCENARIOS[lab.scenario];
  const done = log.days[p.today];
  const run = log.run;
  const start = () => void runner().then((r) => r.startDaily(p.today), failed);
  const older = run && run.day !== p.today;
  return (
    <TitleSheet title={`Daily lab #${dailyNumber(p.today)}`} onClose={p.onClose}>
      <h3 class="replay-name">
        {name}, {CITIES[lab.cityId]?.name}
      </h3>
      <p>{blurb}</p>
      <p>
        {GOAL_TEXT.arr} in two years. The same lab for everyone, and your first finished run of the
        day counts. Your own lab is not touched.
      </p>
      {done && (
        <p class={`replay-verdict is-medal-${done.medal}`}>
          <b>{done.medal ? `${MEDAL_NAME[done.medal]} medal` : 'No medal today'}</b>
          <span>{scoreText('arr', done.score)} ARR</span>
        </p>
      )}
      <div class="replay-actions">
        {run && (
          <button
            type="button"
            class="btn btn-primary btn-block"
            onClick={() => void runner().then((r) => r.resumeDaily(), failed)}
          >
            Continue {older ? `#${dailyNumber(run.day)}` : 'your run'} ({DAILY.weeks - run.week}{' '}
            weeks left)
          </button>
        )}
        {done && !run && <ShareButton day={p.today} name={name} score={done.score} />}
        {(!run || older) && (
          <button
            type="button"
            class={`btn btn-block ${run || done ? 'btn-secondary' : 'btn-primary'}`}
            onClick={start}
          >
            {done ? 'Play again for practice' : "Start today's lab"}
          </button>
        )}
      </div>
    </TitleSheet>
  );
}

function ScenarioSheet(p: { onClose: () => void }) {
  const { medals } = loadLog();
  const [picked, setPicked] = useState<(typeof SCENARIO_IDS)[number] | null>(null);
  const latest = latestSlot();
  const start = (id: (typeof SCENARIO_IDS)[number]) =>
    void runner().then((r) => r.startScenario(id, { seed: randomSeed(), cityId: 'cal' }), failed);
  return (
    <TitleSheet title="Scenarios" onClose={p.onClose}>
      <p>
        A new lab in {CITIES.cal!.name} with a harder start and a goal to reach in{' '}
        {SCENARIO.weeks / WEEKS_PER_YEAR} years. Play on after that for as long as you like.
      </p>
      <ul class="replay-list">
        {SCENARIO_IDS.map((id) => (
          <li>
            <button
              type="button"
              class="replay-pick"
              // A new lab takes over the autosave, as New game does.
              onClick={() => (latest?.slot === 'auto' ? setPicked(id) : start(id))}
            >
              <b>{SCENARIOS[id].name}</b>
              {medals[id] ? <em>{MEDAL_NAME[medals[id]]}</em> : null}
              <span>{SCENARIOS[id].blurb}</span>
              <span>Goal: {GOAL_TEXT[SCENARIO.goals[id].measure].toLowerCase()}.</span>
            </button>
          </li>
        ))}
      </ul>
      {picked && (
        <Confirm
          title={SCENARIOS[picked].name}
          body={`This starts a new lab and takes over the autosave of ${latest?.bankName ?? 'your lab'}. Save that one to a slot first if you want to keep it.`}
          confirmLabel="Start"
          onConfirm={() => start(picked)}
          onCancel={() => setPicked(null)}
        />
      )}
    </TitleSheet>
  );
}
