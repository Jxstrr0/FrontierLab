// What happened on a training run, in order: each event, what you chose and how
// a gamble went. Under the live curve and on the evaluation card.
import { TRAINING_EVENTS } from '../../../data/trainingEvents';
import type { TrainingBeat } from '../../../sim/state';

export function RunStory(p: { beats: TrainingBeat[] | undefined }) {
  const beats = (p.beats ?? []).filter((b) => TRAINING_EVENTS[b.event]);
  if (beats.length === 0) return null;
  return (
    <ol class="lc-story small" aria-label="What happened on this run">
      {beats.map((b, i) => {
        const event = TRAINING_EVENTS[b.event]!;
        const o = event.options.find((x) => x.id === b.option);
        const how = b.won === undefined ? '' : b.won ? ' It paid off.' : ' It didn’t pay off.';
        // Names in titles and labels belong to that week: the story reads without them.
        const plain = (t: string) =>
          t
            .replace('{researcher}', 'A researcher')
            .replace('{rival}', 'A rival')
            .replace('{model}', 'It');
        const label = o && o.label.replace('{researcher}', 'them');
        return (
          <li>
            <b>{i + 1}</b>
            <span>
              {plain(event.title)}.{' '}
              <span class="muted">
                {label ? `We chose: ${label.toLowerCase()}.${how}` : 'Waiting for your answer.'}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
