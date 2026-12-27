// Your run at the Threshold (race update R3, SCREENS §28b): what it asks for,
// the three ways to run it, how it is going, and how the race ended.
import { useState } from 'preact/hooks';
import { FRONTIER_PROJECTS, THRESHOLD } from '../../config/balance';
import { FRONTIER_PROJECTS_BY_ID, THRESHOLD_ID } from '../../data/frontierProjects';
import { FINAL_MODES, type FinalMode } from '../../data/raceWorld';
import * as cmd from '../../sim/commands';
import { riskBand } from '../../sim/modelEval';
import { projectBlock, projectWeekly } from '../../sim/projects';
import { modeBlock, sharedPartner, thresholdNeeds, type Need } from '../../sim/threshold';
import { Badge, Card, Row, StatBar } from '../components';
import { gameDate, money } from '../format/format';
import { arrNeed } from '../projects/ProjectsPanel';
import { act, modal, toast, useGame } from '../store';

const NEED: Record<Need['id'], string> = {
  model: 'Model quality',
  gpus: 'GPUs in your pool',
  people: 'Researchers',
  stars: 'Their stars, together',
};
const show = (n: Need, v: number) =>
  n.id === 'model' ? v.toFixed(1) : Math.floor(v).toLocaleString('en-US');

const RISK = { low: 'Little', some: 'Some', high: 'A lot' } as const;
const TONE = { low: 'good', some: 'warn', high: 'bad' } as const;
const MODES = Object.keys(FINAL_MODES) as FinalMode[];

export function FinalRunCard() {
  const s = useGame();
  if (s.race.over) return <OverCard />;
  if (s.race.final && s.projects.active) return <UnderWay />;
  return <Plan />;
}

function Plan() {
  const s = useGame();
  const sym = s.settings.currency;
  const spec = FRONTIER_PROJECTS_BY_ID[THRESHOLD_ID]!;
  const needs = thresholdNeeds(s);
  const block = projectBlock(s, spec);
  const price = cmd.projectPrice(s, spec.id);
  const [mode, setMode] = useState<FinalMode>('careful');
  const plan = THRESHOLD.modes[mode];
  const weeks = Math.round(spec.weeks * plan.weeks);
  const cost = price * plan.cost;
  const upfront = (cost / weeks) * FRONTIER_PROJECTS.startWeeks;
  const partner = sharedPartner(s);
  const closed = modeBlock(s, mode);
  return (
    <Card>
      <p class="small">One long run that asks for everything you have. Before it can start:</p>
      <ul class="rc-needs">
        {needs.map((n) => (
          <li class={n.met ? 'is-met' : ''}>
            <span aria-hidden="true">{n.met ? '✓' : '○'}</span>
            <span>{NEED[n.id]}</span>
            <span class="rc-need-n">
              {show(n, n.have)} of {show(n, n.want)}
              <span class="sr-only">{n.met ? ', met' : ', not yet'}</span>
            </span>
          </li>
        ))}
        <li class={s.projects.done.includes(spec.requires!) ? 'is-met' : ''}>
          <span aria-hidden="true">{s.projects.done.includes(spec.requires!) ? '✓' : '○'}</span>
          <span>{FRONTIER_PROJECTS_BY_ID[spec.requires!]!.name}</span>
          <span class="rc-need-n">
            {s.projects.done.includes(spec.requires!) ? 'finished' : 'not finished'}
          </span>
        </li>
      </ul>
      {block ? (
        <p class="small muted">{block === 'ARR too low.' ? arrNeed(s, spec.minArr) : block}</p>
      ) : (
        <>
          <div class="rc-modes" role="radiogroup" aria-label="How to run it">
            {MODES.map((id) => (
              <button
                type="button"
                role="radio"
                aria-checked={id === mode}
                class={`rc-mode${id === mode ? ' is-active' : ''}`}
                onClick={() => setMode(id)}
              >
                <strong>
                  {FINAL_MODES[id].name}
                  {id === 'shared' && partner ? `: ${partner.name}` : ''}
                </strong>
                <span class="muted small">{FINAL_MODES[id].line}</span>
              </button>
            ))}
          </div>
          <Row label="Takes about" value={`${weeks} weeks`} />
          <Row label="Cost" value={money(cost, sym)} />
          {closed && <p class="small muted">{closed}</p>}
          <button
            type="button"
            class="btn btn-primary btn-block"
            disabled={!!closed}
            onClick={() => {
              if (act(cmd.startProject, spec.id, mode).ok)
                toast('The final run has begun.', 'good');
            }}
          >
            Begin · keep {money(upfront, sym)} in cash
          </button>
        </>
      )}
    </Card>
  );
}

function UnderWay() {
  const s = useGame();
  const run = s.race.final!;
  const a = s.projects.active!;
  const band = riskBand(run.risk);
  return (
    <Card>
      <div class="rc-stone-head">
        <strong>{FINAL_MODES[run.mode].name}</strong>
        {a.stalled ? (
          <Badge tone="bad">Stalled: short of cash</Badge>
        ) : (
          <Badge tone="info">Under way</Badge>
        )}
      </div>
      <StatBar
        label="Progress"
        value={a.weeksDone}
        max={a.weeks}
        display={`${Math.round((100 * a.weeksDone) / a.weeks)}%`}
      />
      <Row label="Weeks left" value={String(a.weeks - a.weeksDone)} />
      <Row label="Weekly payment" value={money(projectWeekly(a), s.settings.currency)} />
      <div class="rc-stone-head">
        <span>What’s hiding in it</span>
        <Badge tone={TONE[band]}>{RISK[band]}</Badge>
      </div>
      <p class="small muted">
        Three questions come up on the way. What you answer decides how long it takes and what
        you’ll be letting out.
      </p>
    </Card>
  );
}

function OverCard() {
  const s = useGame();
  const over = s.race.over!;
  const year = gameDate(s.meta.startDate, over.week * 7).slice(-4);
  const who = over.by === 'you' ? s.meta.bankName : (s.rivals[over.by]?.name ?? 'A rival');
  const partner = over.partner && s.rivals[over.partner]?.name;
  return (
    <Card>
      <div class="rc-stone-head">
        <strong>
          {over.by === 'nobody'
            ? `Governments stopped the race in ${year}`
            : `${who}${partner ? ` and ${partner}` : ''} crossed the Threshold in ${year}`}
        </strong>
        {over.by !== 'nobody' && (
          <Badge tone={over.safe ? 'good' : 'bad'}>{over.safe ? 'Safely' : 'At a price'}</Badge>
        )}
      </div>
      <p class="small muted">The race is over. The lab, and the world, carry on.</p>
      <button
        type="button"
        class="btn btn-secondary btn-block"
        onClick={() => (modal.value = { type: 'ending' })}
      >
        Read the front page again
      </button>
    </Card>
  );
}
