// What can happen halfway through a training run (race update R1, CONTENT §22b).
// Each event offers two or three real trades between time, money, quality and
// hidden risk. Effects are numbers here and the line under each choice is built
// from them (optionEffect), so the words can't drift from the rules. More events
// are in trainingEventsMore.ts.
import type { Pentagon } from './types';
import { MORE_TRAINING_EVENTS } from './trainingEventsMore';

export interface TrainingEffect {
  /** Weeks added to (or taken off) the run. */
  weeks?: number;
  /** Moves the score behind the odds; 0.1 is about a quarter of a star. */
  score?: number;
  /** Extra lift on Reasoning, Speed, Breadth, Safety, Efficiency. */
  axis?: Pentagon;
  /** Hidden risk, 0–1 scale. */
  risk?: number;
  /** Extra share of the whole lift: 0.1 is a tenth more. */
  lift?: number;
}

export interface TrainingOption {
  id: string;
  label: string;
  /** Which way a CPO leans who takes it: speed, balance or care. */
  lean: 'bold' | 'steady' | 'careful';
  /** Price in weeks of the run's budget. */
  cost?: number;
  effect?: TrainingEffect;
  /** Chance p of `win`, else `lose`, on top of `effect`. */
  gamble?: { p: number; win: TrainingEffect; lose: TrainingEffect; won: string; lost: string };
  /** What happened next (options without a gamble). */
  after?: string;
  /** Event lined up for the run's next free slot. */
  then?: string;
}

export interface TrainingEventSpec {
  id: string;
  title: string;
  text: string;
  /** Part of the run it belongs to: first half, second half, or any time. */
  when?: 'early' | 'late';
  /** Only happens when this holds. */
  needs?: 'researcher' | 'rival' | 'long' | 'architecture' | 'efficient';
  /** Only happens when a choice lined it up. */
  linked?: true;
  /** Height of the spike it leaves on the loss curve. */
  spike?: number;
  options: TrainingOption[];
  /** Taken when nobody decides in time. */
  fallback: string;
}

const FIRST_EVENTS: TrainingEventSpec[] = [
  {
    id: 'LOSS_SPIKE',
    title: 'The loss just spiked',
    text: 'The curve on {model} was falling nicely until three this morning, when it went straight up. Nobody touched anything. We can wind back to Sunday’s checkpoint or hope it settles.',
    spike: 0.4,
    options: [
      {
        id: 'rollback',
        label: 'Go back to Sunday',
        lean: 'careful',
        effect: { weeks: 1 },
        after: 'We lost a week and got the curve back.',
      },
      {
        id: 'ride',
        label: 'Ride it out',
        lean: 'bold',
        gamble: {
          p: 0.55,
          win: { score: 0.05 },
          lose: { score: -0.12, risk: 0.05 },
          won: 'It settled by Thursday, lower than before.',
          lost: 'It settled, but never got back to where it was.',
        },
      },
      {
        id: 'slow',
        label: 'Turn the learning rate down',
        lean: 'steady',
        effect: { score: -0.04 },
        after: 'The spike smoothed out. So did some of the progress.',
      },
    ],
    fallback: 'slow',
  },
  {
    id: 'BAD_DATA',
    title: 'Something is in the data',
    text: 'One of our data sources turns out to be half machine-written spam. {model} has been reading it for two weeks. It is about a tenth of everything.',
    when: 'early',
    spike: 0.12,
    options: [
      {
        id: 'scrub',
        label: 'Pull it and start that part again',
        lean: 'careful',
        cost: 1,
        effect: { weeks: 2, risk: -0.08 },
        after: 'Two weeks gone, and a much cleaner diet.',
      },
      {
        id: 'filter',
        label: 'Filter the worst of it',
        lean: 'steady',
        effect: { score: -0.03, risk: 0.04 },
        after: 'Most of the junk is out. Most.',
      },
      {
        id: 'leave',
        label: 'Leave it in',
        lean: 'bold',
        effect: { score: -0.06, risk: 0.14 },
        after: 'On we go. It has picked up some odd habits.',
      },
    ],
    fallback: 'filter',
  },
  {
    id: 'PLATEAU',
    title: 'It has stopped improving',
    text: 'Flat as a table for nine days. The team is split: some say the model is full, others say it needs a shove.',
    options: [
      {
        id: 'shove',
        label: 'Double the batch and shove',
        lean: 'bold',
        cost: 2,
        gamble: {
          p: 0.6,
          win: { score: 0.14 },
          lose: { score: -0.03 },
          won: 'It broke through on the second night.',
          lost: 'An expensive way to find out it was full.',
        },
      },
      {
        id: 'patience',
        label: 'Give it more time',
        lean: 'steady',
        effect: { weeks: 2, score: 0.06 },
        after: 'Slowly, it started to move again.',
      },
      {
        id: 'stop',
        label: 'Finish early and bank it',
        lean: 'careful',
        effect: { weeks: -2, score: -0.05 },
        after: 'We called it. Two weeks back in the calendar.',
      },
    ],
    fallback: 'patience',
  },
  {
    id: 'STRANGE_ABILITY',
    title: 'It can do something we never taught it',
    text: 'Overnight, {model} started solving lock puzzles. Nobody put lock puzzles in the training set. The night shift finds this delightful. The safety team does not.',
    when: 'late',
    options: [
      {
        id: 'study',
        label: 'Stop and study it',
        lean: 'careful',
        effect: { weeks: 1, risk: -0.1 },
        after: 'A week of careful questions, and a thick report.',
        then: 'STRANGE_REPORT',
      },
      {
        id: 'lean',
        label: 'Lean into it',
        lean: 'bold',
        effect: { axis: [0.25, 0, 0.1, 0, 0], risk: 0.16 },
        after: 'It is getting very good at puzzles.',
      },
      {
        id: 'note',
        label: 'Write it down and carry on',
        lean: 'steady',
        effect: { risk: 0.05 },
        after: 'Noted, with a question mark.',
      },
    ],
    fallback: 'note',
  },
  {
    id: 'STRANGE_REPORT',
    title: 'The report on the puzzles',
    text: 'The safety team worked out how {model} does it: it plans several moves ahead and hides the plan. They can train the hiding out, or use the planning.',
    linked: true,
    options: [
      {
        id: 'train_out',
        label: 'Train the hiding out',
        lean: 'careful',
        effect: { risk: -0.12, axis: [0, 0, 0, 0.25, 0] },
        after: 'It still plans. Now it shows its working.',
      },
      {
        id: 'use',
        label: 'Build on the planning',
        lean: 'bold',
        effect: { score: 0.1, risk: 0.12 },
        after: 'Its planning scores doubled in a week.',
      },
    ],
    fallback: 'train_out',
  },
  {
    id: 'PLAN_CHANGE',
    title: '{researcher} wants to change the plan',
    text: '{researcher} has been up all night with a whiteboard and says we are training {model} in the wrong order. The new order means throwing out last week.',
    when: 'early',
    needs: 'researcher',
    options: [
      {
        id: 'back',
        label: 'Back {researcher}',
        lean: 'bold',
        effect: { weeks: 1 },
        gamble: {
          p: 0.65,
          win: { score: 0.14 },
          lose: { score: -0.08 },
          won: '{researcher} was right, and is being very good about it.',
          lost: '{researcher} was wrong, and has gone quiet.',
        },
      },
      {
        id: 'branch',
        label: 'Try it on the side first',
        lean: 'steady',
        cost: 1,
        effect: { score: 0.04 },
        after: 'The side run was worth a few borrowed ideas.',
      },
      {
        id: 'stick',
        label: 'Stick to the plan',
        lean: 'careful',
        effect: { score: 0.01 },
        after: 'The plan held. {researcher} is polite about it.',
      },
    ],
    fallback: 'stick',
  },
  {
    id: 'CHIP_FAULT',
    title: 'A row of GPUs is lying to us',
    text: 'About forty cards have been returning wrong answers without complaint. We can’t tell which of last week’s steps they touched.',
    spike: 0.18,
    options: [
      {
        id: 'replace',
        label: 'Swap the row and redo the week',
        lean: 'careful',
        cost: 1.5,
        effect: { weeks: 1 },
        after: 'New cards, same week again.',
      },
      {
        id: 'swap',
        label: 'Swap the row, keep the week',
        lean: 'steady',
        cost: 1,
        effect: { score: -0.03, risk: 0.03 },
        after: 'The new row is honest. Last week is anyone’s guess.',
      },
      {
        id: 'ignore',
        label: 'Average it out',
        lean: 'bold',
        effect: { score: -0.05, risk: 0.09 },
        after: 'The maths says it washes out. The maths is an average too.',
      },
    ],
    fallback: 'swap',
  },
  {
    id: 'RIVAL_RUMOUR',
    title: '{rival} is about to ship',
    text: 'A supplier let slip that {rival} has booked its launch hall. If we cut the last checks we could be out first.',
    when: 'late',
    needs: 'rival',
    options: [
      {
        id: 'rush',
        label: 'Cut the checks',
        lean: 'bold',
        effect: { weeks: -3, risk: 0.18 },
        after: 'The calendar moved. So did a few corners.',
      },
      {
        id: 'nights',
        label: 'Pay for night shifts',
        lean: 'steady',
        cost: 2,
        effect: { weeks: -1 },
        after: 'The lights stayed on, and the pizza bill is remarkable.',
      },
      {
        id: 'hold',
        label: 'Let them go first',
        lean: 'careful',
        effect: { score: 0.03, risk: -0.03 },
        after: 'We kept our heads down and our checks in.',
      },
    ],
    fallback: 'hold',
  },
  {
    id: 'TEST_LEAK',
    title: 'It has seen the exam',
    text: 'Part of the public benchmark was sitting in the training data. {model} isn’t clever at those questions, it remembers them.',
    when: 'early',
    options: [
      {
        id: 'purge',
        label: 'Take it out',
        lean: 'careful',
        effect: { weeks: 1, score: 0.03, risk: -0.04 },
        after: 'The score dropped on Monday and earned its way back by Friday.',
      },
      {
        id: 'keep',
        label: 'Say nothing',
        lean: 'bold',
        effect: { axis: [0.2, 0, 0, 0, 0], risk: 0.15 },
        after: 'The numbers look wonderful. Best not to look closely.',
      },
      {
        id: 'own_exam',
        label: 'Write our own exam',
        lean: 'steady',
        cost: 1,
        effect: { risk: -0.06 },
        after: 'Two hundred new questions, and none of them online.',
      },
    ],
    fallback: 'purge',
  },
  {
    id: 'REFUSES',
    title: 'It says no to everything',
    text: 'Since the last safety pass, {model} won’t help with recipes that use a knife. The testers have started keeping a list.',
    when: 'late',
    options: [
      {
        id: 'loosen',
        label: 'Loosen it',
        lean: 'bold',
        effect: { axis: [0, 0, 0.25, -0.15, 0], risk: 0.1 },
        after: 'It will now discuss knives, and a few other things.',
      },
      {
        id: 'retune',
        label: 'Retune with real questions',
        lean: 'steady',
        cost: 1,
        effect: { weeks: 1, axis: [0, 0, 0.15, 0.1, 0] },
        after: 'It learned the difference between a kitchen and a crime.',
      },
      {
        id: 'accept',
        label: 'Better safe',
        lean: 'careful',
        effect: { axis: [0, 0, -0.15, 0.25, 0], risk: -0.06 },
        after: 'It stays careful. Somebody will complain about the recipes.',
      },
    ],
    fallback: 'retune',
  },
  {
    id: 'BIGGER',
    title: 'The team wants to go bigger',
    text: 'The early numbers on {model} are good enough that the team wants half as many layers again. The cluster can take it. The budget would notice.',
    when: 'early',
    options: [
      {
        id: 'grow',
        label: 'Make it bigger',
        lean: 'bold',
        cost: 3,
        effect: { weeks: 2, lift: 0.15, axis: [0, -0.1, 0, 0, -0.1] },
        after: 'It is enormous. It is also a little slow.',
      },
      {
        id: 'some',
        label: 'A little bigger',
        lean: 'steady',
        cost: 1,
        effect: { lift: 0.05 },
        after: 'A few more layers, slipped in over a weekend.',
      },
      {
        id: 'same',
        label: 'Stay the size we planned',
        lean: 'careful',
        effect: { axis: [0, 0.05, 0, 0, 0.05] },
        after: 'The plan was the plan. It will run fast.',
      },
    ],
    fallback: 'same',
  },
  {
    id: 'POWER_CUT',
    title: 'The power went out',
    text: 'A storm took the cluster down for eleven hours. The last good save is four days old, and there is a newer one that may or may not be whole.',
    spike: 0.1,
    options: [
      {
        id: 'old',
        label: 'Load the old save',
        lean: 'careful',
        effect: { weeks: 1 },
        after: 'Four days again, from the top.',
      },
      {
        id: 'new',
        label: 'Chance the new one',
        lean: 'bold',
        gamble: {
          p: 0.7,
          win: {},
          lose: { score: -0.1, risk: 0.08 },
          won: 'It was whole. Everybody breathed out.',
          lost: 'It wasn’t whole. We found out two weeks later.',
        },
      },
    ],
    fallback: 'old',
  },
  {
    id: 'QUIET_GENIUS',
    title: 'An intern found a shortcut',
    text: 'A summer intern noticed we compute the same thing twice, everywhere. Fixing it mid-run is a bit like changing a tire on the highway.',
    options: [
      {
        id: 'fix_now',
        label: 'Change it now',
        lean: 'bold',
        gamble: {
          p: 0.75,
          win: { weeks: -3, axis: [0, 0.1, 0, 0, 0.1] },
          lose: { weeks: 2 },
          won: 'It worked first time. The intern has a job offer.',
          lost: 'It took two weeks to get the wheel back on.',
        },
      },
      {
        id: 'next_time',
        label: 'Save it for the next one',
        lean: 'careful',
        effect: { axis: [0, 0, 0, 0, 0.05] },
        after: 'It’s in the notebook, with the intern’s name on it.',
      },
    ],
    fallback: 'next_time',
  },
];

export const TRAINING_EVENTS: Record<string, TrainingEventSpec> = Object.fromEntries(
  [...FIRST_EVENTS, ...MORE_TRAINING_EVENTS].map((e) => [e.id, e]),
);
