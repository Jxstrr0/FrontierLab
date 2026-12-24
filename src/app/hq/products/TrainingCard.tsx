// Training run card on the Products floor (SIMULATION §16.12, stage C6b):
// pick a name, a focus, a training time and a weekly budget, see the odds of
// each star result and the lift it gives, then start. A run under way is
// RunningRun.tsx.
// Past the frontier cost curve's start (§16.12) the budget's top grows and a
// note says how much dearer each step has become.
import { useState } from 'preact/hooks';
import { DEV_TERMS, MODEL_NAME_MAX, TRAINING } from '../../../config/balance';
import { TRAINING_BET_ORDER, TRAINING_BETS, type TrainingBet } from '../../../data/trainingBets';
import * as cmd from '../../../sim/commands';
import { devSpeed } from '../../../sim/development';
import { atModelCeiling, frontierCostMult } from '../../../sim/frontier';
import { cpoTrainingBonus, researchBonus } from '../../../sim/talent';
import { trainingBudgetTop, trainingLift, trainingOdds } from '../../../sim/training';
import { Card, CoinRating, Row, Stepper } from '../../components';
import { moneyFull, moneyStepper } from '../../format/format';
import { act, toast, useGame } from '../../store';
import { NameField } from './NameField';
import { RunningRun } from './RunningRun';
import { MODEL_AXES, oddsRows, TERM_OPTIONS } from './productSelectors';

type Term = (typeof DEV_TERMS)[number];

const axisName = (i: number) => MODEL_AXES[i]?.[0] ?? '';
/** Show the frontier note once training costs at least this many times the base. */
const FRONTIER_NOTE_FROM = 1.1;

export function TrainingCard() {
  const s = useGame();
  const run = s.training.run;
  return <Card class="pf-dev pf-train">{run ? <RunningRun run={run} /> : <NewRun />}</Card>;
}

function NewRun() {
  const s = useGame();
  const sym = s.settings.currency;
  const suggested = `Gen ${s.training.generation + 1}`;
  const [name, setName] = useState(suggested);
  const [focus, setFocus] = useState(0);
  const [weeks, setWeeks] = useState<Term>(DEV_TERMS[1]);
  const [budget, setBudget] = useState<number>(TRAINING.minWeekly);
  const [bet, setBet] = useState<TrainingBet>('recipe');
  const short = s.company.cash < budget;
  const pace = Math.ceil(weeks / devSpeed(s));
  const rows = oddsRows(trainingOdds(s, weeks, budget, focus, bet));

  const team = Math.round(researchBonus(s, focus) * 100);
  const chief = Math.round(cpoTrainingBonus(s) * 100);
  const boostText =
    team > 0 && chief > 0
      ? `Your research team adds +${team}, your CPO +${chief}.`
      : team > 0
        ? `Your research team adds +${team}.`
        : chief > 0
          ? `Your CPO adds +${chief}.`
          : '';

  const start = () => {
    const r = act(cmd.startTrainingRun, { name, focus, weeks, weeklyBudget: budget, bet });
    if (r.ok) toast(`${name.trim()}: training started.`, 'good');
  };

  return (
    <div class="stack">
      <p class="muted small">
        Train the next version of your AI model. It starts from the model you use now and gets
        better on every measure, most of all on the focus you pick. Things will come up on the way,
        and how you answer them shapes what you get.
      </p>
      <NameField label="New model name" value={name} max={MODEL_NAME_MAX} onInput={setName} />
      <div>
        <div class="field-label pf-label">Plan</div>
        <div class="lc-bets" role="radiogroup" aria-label="Plan">
          {TRAINING_BET_ORDER.map((id) => (
            <button
              type="button"
              role="radio"
              aria-checked={id === bet}
              class={`lc-bet${id === bet ? ' is-active' : ''}`}
              onClick={() => setBet(id)}
            >
              <span class="lc-bet-name">{TRAINING_BETS[id].name}</span>
              <span class="muted small">{TRAINING_BETS[id].line}</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <div class="field-label pf-label">Focus</div>
        <div class="pf-focus" role="radiogroup" aria-label="Focus">
          {MODEL_AXES.map((a, i) => (
            <button
              type="button"
              role="radio"
              aria-checked={i === focus}
              class={`pf-focus-opt${i === focus ? ' is-active' : ''}`}
              onClick={() => setFocus(i)}
            >
              {a[0]}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div class="field-label pf-label">Training time</div>
        <div class="segmented" role="radiogroup" aria-label="Training time">
          {TERM_OPTIONS.map((o) => (
            <button
              type="button"
              role="radio"
              aria-checked={o.value === String(weeks)}
              class={`segmented-opt${o.value === String(weeks) ? ' is-active' : ''}`}
              onClick={() => setWeeks(Number(o.value) as Term)}
            >
              {o.label}
            </button>
          ))}
        </div>
        {pace !== weeks && (
          <p class="muted small hq-note">About {pace} weeks at the Products team’s current pace.</p>
        )}
      </div>
      <div>
        <Stepper
          label="Weekly budget"
          value={budget}
          min={TRAINING.minWeekly}
          max={trainingBudgetTop(s)}
          step={TRAINING.budgetStep}
          {...moneyStepper(sym)}
          onChange={setBudget}
        />
        <Row label="Total cost" value={moneyFull(budget * weeks, sym)} strong />
        <FrontierNote />
      </div>
      <div class="pf-odds pf-train-odds" role="table" aria-label="Outcome estimate">
        <div class="field-label pf-label" role="caption">
          Outcome estimate and what each result adds
        </div>
        {rows.map((r) => {
          const lift = trainingLift(r.stars, focus, bet);
          return (
            <div class="pf-odds-row" role="row">
              <span role="rowheader" aria-label={`${r.stars} stars`}>
                <CoinRating value={r.stars} showNumber={false} size={12} />
              </span>
              <span class="pf-odds-pct" role="cell">
                {r.pct}%
              </span>
              <span class="small muted" role="cell">
                +{lift[(focus + 1) % 5]!.toFixed(1)} on all, +
                {(lift[focus]! - lift[(focus + 1) % 5]!).toFixed(1)} more {axisName(focus)}
              </span>
            </div>
          );
        })}
      </div>
      {boostText && <p class="muted small hq-note">{boostText}</p>}
      {short && (
        <p class="hq-blocker small" role="status">
          You need {moneyFull(budget, sym)} in cash for the first week.
        </p>
      )}
      <button
        type="button"
        class="btn btn-primary btn-block"
        disabled={short || !name.trim()}
        onClick={start}
        data-tutorial="training-start"
      >
        Start training
      </button>
    </div>
  );
}

/** How much dearer training has become near the frontier, or that the model is at the ceiling. */
function FrontierNote() {
  const s = useGame();
  if (atModelCeiling(s))
    return (
      <p class="muted small hq-note">
        Every axis is at the ceiling: a run can’t lift this model any further.
      </p>
    );
  const mult = frontierCostMult(s);
  if (mult < FRONTIER_NOTE_FROM) return null;
  return (
    <p class="muted small hq-note">
      Near the frontier every step costs more: budgets go {mult.toFixed(1)}× less far than they did.
    </p>
  );
}
