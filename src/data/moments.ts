// The big moments (SCREENS §21c): what gets a stamped card, a sound, a shake and
// a held beat instead of a passing message. Words and timings only; the rules
// never read this file.

export type MomentTone = 'good' | 'grand' | 'bad' | 'over';

export interface MomentText {
  tone: MomentTone;
  /** The word on the stamp: one or two short words. */
  stamp: string;
  title: string;
  line: string;
}

export const MOMENT = {
  /** How long the card stays up, by tone. A tap ends it sooner. */
  ms: { good: 1700, grand: 2200, bad: 2000, over: 2600 } satisfies Record<MomentTone, number>,
  /** Phone buzz patterns (Android; iPhones have no web vibration). */
  buzz: {
    good: [25],
    grand: [30, 60, 45],
    bad: [70, 50, 70],
    over: [160, 80, 220],
  } satisfies Record<MomentTone, number[]>,
} as const;

/** Milestones worth the big bell; the rest get the ordinary stamp. */
export const GRAND_MILESTONES: ReadonlySet<string> = new Set([
  'ipo',
  'first_model',
  'first_data_center',
  'first_acquisition',
  'deposits_1b',
  'assets_10b',
  'assets_100b',
  'assets_1t',
  'billionaire',
  'rich_list_1',
  'landmark_tower',
  'ten_years',
  'twenty_years',
]);

/** Milestones that already had their moment when it happened (the bid's own stamp). */
export const QUIET_MILESTONES: ReadonlySet<string> = new Set(['first_loan', 'big_contract']);

export const MOMENT_TEXT = {
  milestone: 'Milestone',
  firstOffice: 'Open',
  won: { stamp: 'Signed', title: 'Contract won' },
  profit: { stamp: 'In the black', title: 'First week in profit' },
  model: { stamp: 'Live', title: 'New model live' },
  lead: { stamp: 'First', title: 'You lead the race' },
  passed: { stamp: 'Passed', title: 'You’ve lost the lead' },
  raceMilestone: 'World first',
  behind: { stamp: 'Behind', title: 'We’re losing touch' },
  finalYours: { stamp: 'Begun', title: 'Your final run' },
  finalTheirs: { stamp: 'Warning', title: 'A rival’s final run' },
  crossed: { stamp: 'Threshold', title: 'You crossed it' },
  crossedTheirs: { stamp: 'Second', title: 'Somebody got there first' },
  trained: { stamp: 'Trained', title: 'The run is done' },
  tender: { stamp: 'Awarded', title: 'Public contract won' },
  deal: { stamp: 'Closed', title: 'Deal closed' },
  dataCenter: { stamp: 'Online', title: 'Data centre online' },
  outage: { stamp: 'Outage', title: 'Service is down' },
  rumours: { stamp: 'Rumours', title: 'Customers are leaving' },
  licence: { stamp: 'Revoked', title: 'Licence revoked' },
  red: { stamp: 'In the red', title: 'Cash is below zero' },
  over: { stamp: 'Insolvent', title: 'The money ran out' },
  skip: 'Tap to carry on',
} as const;
