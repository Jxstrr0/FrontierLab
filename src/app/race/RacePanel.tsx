// The race (race update R3, SCREENS §28b): every lab on the road to the
// Threshold, how dangerous the world has become, the milestones on the way and
// your own final run.
import { FALLING_BEHIND, RACE_MILESTONE_AT, WORLD_RISK } from '../../config/balance';
import { RACE_MILESTONES } from '../../data/raceWorld';
import { behindBy, lag, lagMorale, lagSignups } from '../../sim/danger';
import { raceStanding, roadShare, type Racer } from '../../sim/raceStanding';
import { worldRisk, worldRiskBand, type WorldRiskBand } from '../../sim/raceWorld';
import type { GameState } from '../../sim/state';
import { Badge, Card, Panel, Portrait, Row, SectionTitle } from '../components';
import { gameDate } from '../format/format';
import { LeaderPortrait, styleName } from '../rivals/RaceLeader';
import { closePanel, useGame } from '../store';
import { FinalRunCard } from './FinalRunCard';
import { NextStep } from './NextStep';
import { placeText } from './raceText';
import './race.css';

/** Labs drawn on the road besides yours. */
const SHOWN = 5;
/** Past this many weeks an estimate means nothing. */
const FAR = 52 * 25;

export function RacePanel() {
  const s = useGame();
  const st = raceStanding(s);
  const shown = st.racers.filter((r, i) => r.you || i < SHOWN + 1).slice(0, SHOWN + 1);
  const mine = st.racers[st.place - 1]!;
  const racers = shown.includes(mine) ? shown : [...shown.slice(0, SHOWN), mine];
  return (
    <Panel title="The race" subtitle={placeText(st)} onClose={closePanel}>
      <div class="stack">
        <p class="small">
          Every lab is heading for the Threshold: the first model that can do research on its own.
        </p>
        <Card class="rc-road" tutorial="race-road">
          <RoadHead s={s} />
          {racers.map((r) => (
            <RoadRow key={r.id} s={s} r={r} place={st.racers.indexOf(r) + 1} />
          ))}
        </Card>
        <NextStep s={s} />
        <BehindCard s={s} />
        <SectionTitle>Your final run</SectionTitle>
        <FinalRunCard />
        <SectionTitle>World risk</SectionTitle>
        <WorldRiskCard s={s} />
        <SectionTitle>On the way</SectionTitle>
        <Card>
          <ol class="rc-stones">
            {RACE_MILESTONES.map((m) => {
              const hit = s.race.milestones?.[m.id];
              const by =
                hit?.by === 'you' ? s.meta.bankName : (s.rivals[hit?.by ?? '']?.name ?? 'A rival');
              return (
                <li class={hit ? 'is-passed' : ''}>
                  <div class="rc-stone-head">
                    <strong>{m.name}</strong>
                    {hit ? (
                      <Badge tone="good">
                        {gameDate(s.meta.startDate, hit.week * 7).slice(-4)}
                      </Badge>
                    ) : (
                      <span class="muted small">at {RACE_MILESTONE_AT[m.id].toFixed(1)}</span>
                    )}
                  </div>
                  <p class="small muted">{m.what}</p>
                  <p class="small">{m.change}</p>
                  {hit && <p class="small muted">First there: {by}.</p>}
                </li>
              );
            })}
          </ol>
        </Card>
      </div>
    </Panel>
  );
}

/** What falling behind costs right now (R4), or how close it is. */
function BehindCard(p: { s: GameState }) {
  const gap = behindBy(p.s);
  if (p.s.race.over || gap < FALLING_BEHIND.warnAt) return null;
  const bite = lag(p.s);
  const pc = (x: number) => `${Math.round(x * 100)}%`;
  return (
    <Card>
      <div class="rc-stone-head">
        <strong>{bite > 0 ? 'Falling behind' : 'Losing touch'}</strong>
        <Badge tone={bite > 0 ? 'bad' : 'warn'}>{gap.toFixed(1)} behind</Badge>
      </div>
      {bite > 0 ? (
        <>
          <Row label="New customers" value={`−${pc(1 - lagSignups(p.s))}`} tone="bad" />
          <Row label="Customers leaving" value={`+${pc(FALLING_BEHIND.churn * bite)}`} tone="bad" />
          <Row label="Team morale" value={`−${Math.round(lagMorale(p.s))} points`} tone="bad" />
          <p class="small muted">
            It grows with the gap. A better model of your own is the way back: train one on the
            Products floor.
          </p>
        </>
      ) : (
        <p class="small muted">
          Customers are starting to compare. From {FALLING_BEHIND.free.toFixed(1)} behind, it costs
          sign-ups, customers and morale.
        </p>
      )}
    </Card>
  );
}

/** The road's signposts, over the lanes. */
function RoadHead(p: { s: GameState }) {
  return (
    <div class="rc-row" aria-hidden="true">
      <span />
      <div class="rc-signs">
        {RACE_MILESTONES.map((m, i) => (
          <span
            class={`rc-sign${p.s.race.milestones?.[m.id] ? ' is-passed' : ''}`}
            style={{ left: `${roadShare(RACE_MILESTONE_AT[m.id]) * 100}%` }}
          >
            {i + 1}
          </span>
        ))}
        <span class="rc-sign is-end">Threshold</span>
      </div>
    </div>
  );
}

function RoadRow(p: { s: GameState; r: Racer; place: number }) {
  const { s, r } = p;
  const rival = s.rivals[r.id];
  const when =
    r.weeksToGo > FAR
      ? 'not at this pace'
      : `around ${gameDate(s.meta.startDate, s.clock.day + r.weeksToGo * 7).slice(-4)}`;
  const pct = Math.round(r.share * 100);
  return (
    <div class={`rc-row${r.you ? ' is-you' : ''}${r.final ? ' is-final' : ''}`}>
      {rival ? (
        <LeaderPortrait rival={rival} size={34} />
      ) : (
        <Portrait avatar={s.meta.founderAvatar} size={34} />
      )}
      <div>
        <div class="rc-lane-head">
          <span class="rc-lab">
            {p.place}. {r.lab}
          </span>
          <span class="rc-q">{r.quality.toFixed(1)}</span>
        </div>
        <div
          class="rc-lane"
          role="progressbar"
          aria-label={`${r.lab}, distance to the Threshold`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <span class="rc-fill" style={{ width: `${pct}%` }} />
          {RACE_MILESTONES.map((m) => (
            <span
              class="rc-tick"
              style={{ left: `${roadShare(RACE_MILESTONE_AT[m.id]) * 100}%` }}
            />
          ))}
        </div>
        <div class="muted small">
          {[r.you ? 'You' : rival && styleName(rival), r.final ? 'on its final run' : '', when]
            .filter(Boolean)
            .join(' · ')}
        </div>
      </div>
    </div>
  );
}

const BAND: Record<WorldRiskBand, { tone: 'good' | 'warn' | 'bad'; label: string; line: string }> =
  {
    calm: {
      tone: 'good',
      label: 'Calm',
      line: 'Most labs test before they ship, and it shows.',
    },
    tense: {
      tone: 'warn',
      label: 'Tense',
      line: 'Too many labs are shipping things they haven’t looked inside.',
    },
    high: {
      tone: 'bad',
      label: 'Dangerous',
      line: 'Governments have written emergency rules: every safety tier takes more to reach until it drops.',
    },
  };

function WorldRiskCard(p: { s: GameState }) {
  const risk = worldRisk(p.s);
  const band = BAND[worldRiskBand(risk)];
  const pct = Math.round(risk * 100);
  return (
    <Card>
      <div class="rc-stone-head">
        <strong>{pct} of 100</strong>
        <Badge tone={band.tone}>{band.label}</Badge>
      </div>
      <div
        class="rc-gauge"
        role="meter"
        aria-label="World risk"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        style={{ '--mid': `${WORLD_RISK.mid * 100}%`, '--high': `${WORLD_RISK.high * 100}%` }}
      >
        <span class="rc-needle" style={{ left: `${pct}%` }} />
      </div>
      <p class="small">{band.line}</p>
      <p class="small muted">
        Launches with a lot hidden push it up, yours most of all. Tests, fixes, pauses, truces, a
        Safety Institute and a Strong safety tier bring it down.
      </p>
    </Card>
  );
}
