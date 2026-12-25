// "Your next step" under the road (SCREENS §28b): the one thing that moves a new
// lab along the race, and a button to where it is done.
import type { RaceStep } from '../../sim/raceNext';
import { raceNextStep } from '../../sim/raceNext';
import type { GameState } from '../../sim/state';
import { Card } from '../components';
import { openPanel, type PanelRoute } from '../store';

const PRODUCTS: PanelRoute = { type: 'hq', dept: 'products' };
const STEPS: Record<RaceStep, { title: string; line: string; go: string; to: PanelRoute }> = {
  profit: {
    title: 'Get a sales office into profit',
    line: 'We rent our model for now, and so could anyone. Building our own costs a lot every week, so the office has to pay its way first: offer more, run campaigns and win contracts.',
    go: 'See the sales offices',
    to: { type: 'branches' },
  },
  floor: {
    title: 'Open a Products floor',
    line: 'We rent our model for now, and so could anyone. A head office with a Products floor can train one of our own. It adds to the weekly bill, so keep cash in hand for the run as well.',
    go: 'Go to HQ',
    to: { type: 'hq' },
  },
  train: {
    title: 'Train our first model',
    line: 'The Products floor is ready. Pick a plan and a focus, and start a run.',
    go: 'Go to the Products floor',
    to: PRODUCTS,
  },
  wait: {
    title: 'Our model is in the works',
    line: 'The Products floor shows how it is coming along.',
    go: 'Go to the Products floor',
    to: PRODUCTS,
  },
  ship: {
    title: 'Ship the model we trained',
    line: 'It counts in the race once customers are using it. Ship it as it is, or test it for hidden risk first.',
    go: 'Go to the Products floor',
    to: PRODUCTS,
  },
};

export function NextStep(p: { s: GameState }) {
  const id = raceNextStep(p.s);
  if (!id) return null;
  const step = STEPS[id];
  return (
    <Card>
      <p class="muted small">Your next step</p>
      <strong>{step.title}</strong>
      <p class="small">{step.line}</p>
      <button type="button" class="btn btn-secondary btn-block" onClick={() => openPanel(step.to)}>
        {step.go}
      </button>
    </Card>
  );
}
