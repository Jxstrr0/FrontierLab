// The loss curve (race update R1, SCREENS §10): the picture of a training run.
// The dashed line is the plan, the inked line is what the run has done so far,
// and each numbered mark is a moment something happened. Below the plan is good.
import type { TrainingRun } from '../../../sim/state';
import { expectedLoss } from '../../../sim/trainingRun';
import { TRAINING_CURVE } from '../../../config/balance';
import './lossCurve.css';

const W = 320;
/** Full height on the training card, short in the question sheet. */
const TALL = 150;
const SHORT = 84;
const PAD = { left: 8, right: 10, top: 10, bottom: 20 };
const TOP = 1.1;
/** Gap to the plan, in loss, before the run counts as ahead or behind. */
const CLEAR = 0.03;
/** Points averaged when judging where the run stands. */
const RECENT = 3;

const x = (share: number) => PAD.left + share * (W - PAD.left - PAD.right);
const yIn = (H: number) => (loss: number) =>
  PAD.top + (1 - Math.max(0, Math.min(TOP, loss)) / TOP) * (H - PAD.top - PAD.bottom);
const path = (pts: [number, number][]) =>
  pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join('');

const PLAN = Array.from({ length: 41 }, (_, i) => i / 40);

/** How the run is doing against its plan, from its last few points. */
export function curveReading(run: TrainingRun): string {
  const curve = run.curve ?? [];
  const last = curve.length - 1;
  const share = run.progress / run.weeks;
  if (last < RECENT || share <= TRAINING_CURVE.leakFrom) return 'Too early to read.';
  let gap = 0;
  for (let i = last - RECENT + 1; i <= last; i++)
    gap += (curve[i]! - expectedLoss((i / last) * share)) / RECENT;
  if ((run.bump ?? 0) > 0.05) return 'Still settling after a jolt.';
  if (gap < -CLEAR) return 'Under the plan: better than expected.';
  if (gap > CLEAR) return 'Over the plan: worse than expected.';
  return 'Close to the plan.';
}

export function LossCurve(p: { run: TrainingRun; short?: boolean }) {
  const { run } = p;
  const H = p.short ? SHORT : TALL;
  const y = yIn(H);
  const curve = run.curve;
  if (!curve) return null;
  const share = Math.min(1, run.progress / run.weeks);
  const last = Math.max(1, curve.length - 1);
  const at = (i: number): [number, number] => [x((i / last) * share), y(curve[i]!)];
  const line = curve.map((_, i) => at(i));
  const tip = line[line.length - 1]!;
  const reading = curveReading(run);
  return (
    <figure class="lc">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        class="lc-svg"
        role="img"
        aria-label={`Training loss for ${run.name}. ${reading}`}
      >
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <line class="lc-rule" x1={PAD.left} x2={W - PAD.right} y1={y(v)} y2={y(v)} />
        ))}
        <path class="lc-plan" d={path(PLAN.map((v) => [x(v), y(expectedLoss(v))]))} />
        {line.length > 1 && (
          <path
            class="lc-wash"
            d={`${path(line)}L${tip[0].toFixed(1)} ${y(0).toFixed(1)}L${x(0)} ${y(0).toFixed(1)}Z`}
          />
        )}
        <path class="lc-line" d={path(line)} />
        <line class="lc-base" x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} />
        {(run.beats ?? []).map((b, i) => {
          const [cx, cy] = at(Math.min(b.at, last));
          return (
            <g class={`lc-mark${b.option ? '' : ' is-open'}`}>
              <circle cx={cx} cy={cy} r={7.5} />
              <text x={cx} y={cy + 3.5}>
                {b.option ? i + 1 : '?'}
              </text>
            </g>
          );
        })}
        <circle class="lc-tip" cx={tip[0]} cy={tip[1]} r={3.5} />
        <text class="lc-label" x={PAD.left} y={H - 5}>
          Loss, week by week
        </text>
        <text class="lc-label is-end" x={W - PAD.right} y={H - 5}>
          Done
        </text>
      </svg>
      <figcaption class="lc-reading small">
        <span class="lc-key" aria-hidden="true" /> plan · <strong>{reading}</strong>
      </figcaption>
    </figure>
  );
}
