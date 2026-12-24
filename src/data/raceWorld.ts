// The race's landmarks (race update R3, CONTENT §15c): three milestones every
// lab is heading past, each a lasting change to the world, and the ways to run
// at the Threshold, the first model that can do research on its own. Numbers in
// RACE_MILESTONES, WORLD_RISK and THRESHOLD (balance.ts).

export type RaceMilestoneId = 'colleague' | 'exam' | 'quickening';

export interface RaceMilestoneSpec {
  id: RaceMilestoneId;
  name: string;
  /** What the model did. */
  what: string;
  /** What changes for good. */
  change: string;
}

export const RACE_MILESTONES: readonly RaceMilestoneSpec[] = [
  {
    id: 'colleague',
    name: 'First Colleague',
    what: 'A model does a full day’s office work, and nobody notices until it asks for time off.',
    change: 'Everyone wants one: more new customers for every lab, for good.',
  },
  {
    id: 'exam',
    name: 'The Long Exam',
    what: 'A model passes every professional exam there is, in one sitting, and politely corrects two of them.',
    change: 'Governments step in: every safety tier takes more to reach, for good.',
  },
  {
    id: 'quickening',
    name: 'The Quickening',
    what: 'Models begin to speed up the work of building models.',
    change: 'Rivals panic: they ship more often and hide more when they do.',
  },
];

/** How a lab runs at the Threshold. */
export type FinalMode = 'careful' | 'rush' | 'shared';

export const FINAL_MODES: Record<FinalMode, { name: string; line: string }> = {
  careful: {
    name: 'Carefully',
    line: 'Every step checked twice. Needs an Adequate safety tier. Slowest, and hides least.',
  },
  rush: {
    name: 'Flat out',
    line: 'Skip what can be skipped. Fastest, and nobody will know what’s in it.',
  },
  shared: {
    name: 'With another lab',
    line: 'Half the bill and two sets of eyes. Needs a truce in force. The credit is shared too.',
  },
};
