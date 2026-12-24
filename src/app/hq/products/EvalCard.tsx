// The evaluation of a freshly trained model (race update R1, SCREENS §10): its
// result, the story of its run and its hidden risk, unknown until tested. Ship
// it, test it, fix it or shelve it.
import { MODEL_EVAL } from '../../../config/balance';
import { TRAINING_BETS } from '../../../data/trainingBets';
import * as cmd from '../../../sim/commands';
import { evalCost, modelToJudge, riskBand, type RiskBand } from '../../../sim/modelEval';
import { bestRivalModel } from '../../../sim/rivalModels';
import { activeModel, modelQuality } from '../../../sim/underwriting';
import { Badge, Card, CoinRating, Row } from '../../components';
import { money } from '../../format/format';
import { act, toast, useGame } from '../../store';
import { radarText } from './productSelectors';
import { RunStory } from './RunStory';

const BAND: Record<RiskBand, { tone: 'good' | 'warn' | 'bad'; label: string; line: string }> = {
  low: { tone: 'good', label: 'Low', line: 'The testers found little worth writing down.' },
  some: {
    tone: 'warn',
    label: 'Some',
    line: 'The testers got it to misbehave with some effort. Expect the odd bad headline.',
  },
  high: {
    tone: 'bad',
    label: 'High',
    line: 'The testers are worried. Shipped as it is, expect jailbreaks, lawsuits and leaks.',
  },
};

export function EvalCard() {
  const s = useGame();
  const m = modelToJudge(s);
  if (!m?.eval) return null;
  const e = m.eval;
  const sym = s.settings.currency;
  const quality = modelQuality(m);
  const gain = quality - modelQuality(activeModel(s));
  const best = bestRivalModel(s) ?? 0;
  const band = e.known ? BAND[riskBand(e.risk)] : undefined;
  const ship = () => {
    if (act(cmd.activateModel, m.id).ok)
      toast(`${m.name} launches: the paper has the story.`, 'good');
  };
  return (
    <Card class="pf-dev pf-eval">
      <div class="pf-dev-head">
        <div class="pf-dev-title">
          <span class="pf-dev-name">{m.name} is trained</span>
          <span class="muted small">{e.bet ? TRAINING_BETS[e.bet].name : 'Training run'}</span>
        </div>
        <CoinRating value={e.stars} showNumber={false} size={16} />
      </div>
      <Row
        label="Benchmark score"
        value={`${radarText(quality)} (${gain >= 0 ? '+' : '−'}${Math.abs(gain).toFixed(1)})`}
        strong
      />
      <Row label="Best rival" value={radarText(best)} tone="dim" />
      <div class="lc-risk">
        <span>Hidden risk</span>
        <Badge tone={band?.tone ?? 'info'}>{band?.label ?? 'Not tested'}</Badge>
      </div>
      <p class="muted small">
        {e.job
          ? e.job.kind === 'test'
            ? `In testing: ${weeks(e.job.weeksLeft)} left.`
            : `Fixes under way: ${weeks(e.job.weeksLeft)} left.`
          : (band?.line ??
            'The score says how clever it is. Only testing says what else it might do.')}
      </p>
      <RunStory beats={e.beats} />
      {!e.job && (
        <>
          <button type="button" class="btn btn-primary btn-block" onClick={ship}>
            {e.known ? 'Ship it' : 'Ship it untested'}
          </button>
          {!e.known && (
            <button
              type="button"
              class="btn btn-secondary btn-block"
              onClick={() => act(cmd.testModel, m.id)}
            >
              Test it first · {weeks(MODEL_EVAL.testWeeks)}, {money(evalCost(e, 'test'), sym)}
            </button>
          )}
          {e.known && !e.fixed && (
            <button
              type="button"
              class="btn btn-secondary btn-block"
              onClick={() => act(cmd.fixModel, m.id)}
            >
              Fix it · {weeks(MODEL_EVAL.fixWeeks)}, {money(evalCost(e, 'fix'), sym)}
            </button>
          )}
          <button
            type="button"
            class="btn btn-secondary btn-block"
            onClick={() => {
              if (act(cmd.shelveModel, m.id).ok)
                toast(`${m.name} is on the shelf. Find it in Manage models.`, 'info');
            }}
          >
            Shelve it
          </button>
        </>
      )}
    </Card>
  );
}

const weeks = (n: number) => `${n} week${n === 1 ? '' : 's'}`;
