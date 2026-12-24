// A training run under way (SCREENS §10, race update R1): the live loss curve,
// what has happened so far, the odds as they stand, and Cancel (asks first).
import { useState } from 'preact/hooks';
import { TRAINING_BETS } from '../../../data/trainingBets';
import * as cmd from '../../../sim/commands';
import type { TrainingRun } from '../../../sim/state';
import { pausedByPact, trainingWeeksLeft } from '../../../sim/training';
import { Confirm, Row } from '../../components';
import { moneyFull } from '../../format/format';
import { act, useGame } from '../../store';
import { LossCurve } from './LossCurve';
import { ProjectProgress } from './ProjectProgress';
import { MODEL_AXES } from './productSelectors';
import { RunStory } from './RunStory';

export function RunningRun(p: { run: TrainingRun }) {
  const s = useGame();
  const sym = s.settings.currency;
  const [cancelling, setCancelling] = useState(false);
  const r = p.run;
  const share = r.weeks > 0 ? r.progress / r.weeks : 0;
  const left = trainingWeeksLeft(s, r);
  const paused = pausedByPact(s) ? 'Waiting out the pause' : !s.departments.products;
  return (
    <>
      <div class="pf-dev-title">
        <span class="pf-dev-name">{r.name}</span>
        <span class="muted small">
          {r.bet ? TRAINING_BETS[r.bet].name : 'Training'} · focus on {MODEL_AXES[r.focus]?.[0]}
        </span>
      </div>
      <LossCurve run={r} />
      <ProjectProgress
        label={`${r.name} training progress`}
        share={share}
        left={left}
        paused={paused}
      />
      <RunStory beats={r.beats} />
      <Row
        label="Chance of 4★ or better"
        value={`${Math.round((r.odds[3]! + r.odds[4]!) * 100)}%`}
      />
      <Row label="Weekly budget" value={moneyFull(r.weeklyBudget, sym)} />
      <Row label="Spent so far" value={moneyFull(r.spent, sym)} tone="dim" />
      <button
        type="button"
        class="btn btn-secondary btn-block pf-dev-cancel"
        onClick={() => setCancelling(true)}
      >
        Cancel training
      </button>
      {cancelling && (
        <Confirm
          title={`Stop training ${r.name}?`}
          body={`The ${moneyFull(r.spent, sym)} spent so far is gone, and the run stops for good.`}
          confirmLabel="Stop training"
          danger
          onConfirm={() => {
            setCancelling(false);
            act(cmd.cancelTrainingRun);
          }}
          onCancel={() => setCancelling(false)}
        />
      )}
    </>
  );
}
