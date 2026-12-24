// How rival leaders race and what they say (race update R2, CONTENT §15b). Each
// lab gets one of four styles, drawn from the ones its strategy leans to. The
// numbers are in RACE_STYLE_NUMBERS (balance.ts); the words are here.
import type { Strategy } from './rivals';

export type RaceStyle = 'reckless' | 'careful' | 'open' | 'copycat';

export const RACE_STYLE_NAMES: Record<RaceStyle, { name: string; line: string }> = {
  reckless: { name: 'Reckless', line: 'Ships often and tests later. It blows up on them.' },
  careful: { name: 'Careful', line: 'Ships rarely, in big steps. May ask everyone to slow down.' },
  open: { name: 'Open', line: 'Publishes a lot and holds few grudges. May offer a truce.' },
  copycat: { name: 'Copycat', line: 'Follows the leader, one step behind and catching up.' },
};

/** Chance of each style by strategy, in the order below. */
export const STYLE_ORDER: readonly RaceStyle[] = ['reckless', 'careful', 'open', 'copycat'];
export const STYLE_ODDS: Record<Strategy, readonly [number, number, number, number]> = {
  incumbent: [0, 0.5, 0, 0.5],
  disruptor: [0.8, 0, 0, 0.2],
  premium: [0.3, 0.7, 0, 0],
  community: [0, 0.15, 0.85, 0],
};

/** What a leader says. {lab} is yours, {model} and {theirs} the two models, {name} a researcher. */
export const RACE_WORDS: Record<
  'tookLead' | 'youLead' | 'blowUp' | 'copied' | 'leak' | 'grudge' | 'truce' | 'caught',
  Record<RaceStyle, readonly string[]>
> = {
  tookLead: {
    reckless: [
      'First. Again. {lab} can read about it in the paper.',
      'Somebody tell {lab} the race started without them.',
    ],
    careful: [
      'We took our time, and it shows. {lab} pushed us to do better.',
      'I’d rather be right than first. This week we’re both.',
    ],
    open: [
      'The notes are online. {lab} is welcome to them.',
      'We’re in front because a lot of people helped. Come and help.',
    ],
    copycat: [
      'We learned a great deal from {lab}. Thank you, {lab}.',
      'They showed us the road. We just drove faster.',
    ],
  },
  youLead: {
    reckless: [
      'Enjoy it, {lab}. We ship on Tuesday.',
      '{model} is fine. Fine isn’t what we’re building.',
    ],
    careful: [
      '{model} is good work. I hope {lab} tested it as well as they built it.',
      'Congratulations to {lab}. Now the hard part is theirs.',
    ],
    open: [
      'Lovely work from {lab}. We’d love to see how it’s done.',
      'Hats off to {lab}. Publish it and we’ll buy the drinks.',
    ],
    copycat: [
      'We’re studying {model} with great interest.',
      'Very impressive. Our version will be along shortly.',
    ],
  },
  blowUp: {
    reckless: [
      'It was one bad week. You can’t race in slippers.',
      'We’ve switched the worst of it off.',
    ],
    careful: ['We missed it. We’re stopping until we know how.', 'This one is on me.'],
    open: ['The full report is public. It isn’t pretty.', 'We’ll fix it in the open.'],
    copycat: [
      'We believed the original had been tested.',
      'We’re asking hard questions about where we got it.',
    ],
  },
  copied: {
    reckless: [
      'It was lying there. We picked it up.',
      '{model}? Never heard of it. Nice bones, though.',
    ],
    careful: [
      'We checked {model} line by line before we built on it.',
      'Credit where it’s due: this began as {model}.',
    ],
    open: [
      'Built on {model}. Thank you, {lab}. This is how it should work.',
      '{lab} opened a door. We walked through it.',
    ],
    copycat: ['Inspired by {model}. Heavily.', 'Why write it twice?'],
  },
  leak: {
    reckless: ['Look what fell out of my pocket.', 'Those numbers? Real. Mostly.'],
    careful: ['Those scores weren’t ours to share yet.', 'I’d have waited for the tests.'],
    open: ['We post our numbers as we get them.', 'Here’s where we are this week.'],
    copycat: ['Early numbers look very familiar.', 'We may have rounded up.'],
  },
  grudge: {
    reckless: [
      '{lab} took {name}. I’ll take two.',
      'I hope {lab} pays {name} well. We’re about to call the rest.',
    ],
    careful: [
      'We’re sorry to lose {name}. We’ll remember how it was done.',
      'There are better ways to hire.',
    ],
    open: ['Good luck to {name}. {lab} could have asked.', 'We’ll miss {name}. We’d have shared.'],
    copycat: ['If {lab} hires that way, so can we.', 'Noted. Copied, even.'],
  },
  truce: {
    reckless: ['A truce? Fine. For now.', 'I’ve signed it. I’ve even read some of it.'],
    careful: [
      'Two labs checking each other’s work. It’s a start.',
      'This is the sensible thing. I’m glad.',
    ],
    open: ['Shared notes, shared coffee. We’re delighted.', 'More of this, please.'],
    copycat: ['We look forward to reading {lab}’s notes.', 'An excellent arrangement.'],
  },
  caught: {
    reckless: ['Even I’d have waited a month.', 'Welcome to my side of the room, {lab}.'],
    careful: ['{lab} gave me its word.', 'We stopped. {lab} didn’t. I won’t ask twice.'],
    open: ['I’m sad about this one.', 'Trust is slow to build, {lab}.'],
    copycat: ['We’d never do such a thing. In writing.', 'Interesting approach by {lab}.'],
  },
};
