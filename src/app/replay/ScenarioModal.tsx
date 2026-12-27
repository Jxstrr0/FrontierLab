// A scenario's goal (race update R6): the briefing on day one, where you stand
// when opened from the menu, and the verdict once the deadline passes. A daily
// run ends on its verdict, with the streak and a text to share; a career
// scenario carries on.
import { ARR_COUNTS } from '../../data/arrRule';
import { CITIES } from '../../data/cities';
import { GOAL_TEXT, MEDAL_NAME, SCENARIOS } from '../../data/scenarios';
import { dailyNumber, dailyStreak, weekSquares } from '../../sim/daily';
import { scenarioGoal, scenarioStanding } from '../../sim/scenarioGoal';
import { Modal } from '../components';
import { modal, screen, setGame, useGame } from '../store';
import { loadLog, scoreText, yearsText } from './log';
import { lastCounted } from './replay';
import { ShareButton } from './ShareButton';
import './replay.css';

const MEDALS = [1, 2, 3] as const;

export function ScenarioModal() {
  const s = useGame();
  const sc = s.scenario;
  if (!sc) return null;
  const sym = s.settings.currency;
  const { measure, medals } = scenarioGoal(sc);
  const now = sc.result ?? scenarioStanding(s, sc);
  const left = sc.endWeek - s.clock.week;
  const name = SCENARIOS[sc.id].name;
  const close = () => (modal.value = null);
  const done = sc.result !== undefined;
  const over = done && sc.daily !== undefined;
  const leave = () => {
    setGame(null);
    screen.value = 'title';
  };
  const fresh = s.clock.week === sc.startWeek;

  return (
    <Modal
      title={sc.daily ? `Daily lab #${dailyNumber(sc.daily)}` : name}
      class="replay-modal"
      onClose={over ? undefined : close}
      footer={
        over ? (
          <div class="btn-row">
            <button type="button" class="btn btn-secondary" onClick={leave}>
              Back to title
            </button>
            {lastCounted && <ShareButton day={sc.daily!} name={name} score={now.score} />}
          </div>
        ) : (
          <button type="button" class="btn btn-primary btn-block" onClick={close}>
            {done ? 'Keep playing' : fresh ? 'Start' : 'Back to the lab'}
          </button>
        )
      }
    >
      {done ? (
        <p class={`replay-verdict is-medal-${now.medal}`}>
          <b>{now.medal ? `${MEDAL_NAME[now.medal]} medal` : 'No medal this time'}</b>
          <span>
            {s.flags.gameOver === 'absorbed'
              ? 'You sold the lab'
              : s.flags.gameOver
                ? 'The lab ran out of cash'
                : scoreText(measure, now.score, sym)}
          </span>
        </p>
      ) : (
        <>
          {sc.daily && (
            <h3 class="replay-name">
              {name}, {CITIES[s.meta.homeCityId]?.name}
            </h3>
          )}
          <p>{SCENARIOS[sc.id].blurb}</p>
          <p>
            <b>{GOAL_TEXT[measure]}</b> in {yearsText(sc.endWeek - sc.startWeek)}.
            {!fresh && ` ${left} weeks left.`}
          </p>
        </>
      )}
      {measure === 'arr' && <p class="muted small">Medals count {ARR_COUNTS}.</p>}
      <ul class="replay-medals">
        {MEDALS.map((m) => (
          <li class={now.medal >= m ? 'is-won' : ''}>
            <span>
              {now.medal >= m ? '✓ ' : ''}
              {MEDAL_NAME[m]}
            </span>
            <b>{scoreText(measure, medals[m - 1]!, sym)}</b>
          </li>
        ))}
        {!done && !fresh && (
          <li class="replay-now">
            <span>You today</span>
            <b>{scoreText(measure, now.score, sym)}</b>
          </li>
        )}
      </ul>
      {over && <DailyFoot day={sc.daily!} />}
      {done && !over && <p class="muted small">The goal is settled. Your lab carries on.</p>}
      {fresh && sc.daily && (
        <p class="muted small">
          The same lab for everyone today. Your first finished run counts. Play at 4× and it takes
          about ten minutes.
        </p>
      )}
    </Modal>
  );
}

function DailyFoot(p: { day: string }) {
  if (!lastCounted)
    return (
      <p class="muted small">Practice run. Your first finish of the day is the one that counts.</p>
    );
  const log = loadLog();
  const streak = dailyStreak(log, p.day);
  return (
    <p class="replay-week">
      <span aria-hidden="true">{weekSquares(log, p.day)}</span>
      <span>{streak === 1 ? 'First day of a streak' : `${streak} days in a row`}</span>
    </p>
  );
}
