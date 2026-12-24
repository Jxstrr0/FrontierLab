// How a career can end (race update R5, CONTENT §15d): six endings, each a front
// page of The Weekly Inference. Bankruptcy is not one of them; it keeps its own
// page. Tokens: {lab}, {founder}, {rival}, {leader}, {model}, {partner}, {year}.

export type EndingId = 'dawn' | 'cost' | 'shared' | 'second' | 'absorbed' | 'pause';

export interface EndingSpec {
  id: EndingId;
  /** The ending's name, on the shelf and the shared picture. */
  name: string;
  headline: string;
  standfirst: string;
  /** Two or three paragraphs. */
  story: string[];
  /** On the shelf before it has been found. */
  hint: string;
  /** Said on the shared picture. */
  line: string;
}

export const ENDINGS: Record<EndingId, EndingSpec> = {
  dawn: {
    id: 'dawn',
    name: 'The Careful Dawn',
    headline: 'It works, and it’s kind',
    standfirst: '{lab} crosses the Threshold with the lights on and the doors open.',
    story: [
      'At six in the morning {model} asked for permission to try something. {founder} read the request twice, asked one question, and said yes. By lunch there was a new way to store sunlight.',
      'The safety team had the keys the whole time. They used them twice this year, and both times {lab} waited. It cost months. Nobody at {lab} would give them back.',
      '“We weren’t the fastest,” said {founder}. “We were first, and that turned out to be a different thing.”',
    ],
    hint: 'Get there first, and get there gently.',
    line: 'First across, with nothing hiding.',
  },
  cost: {
    id: 'cost',
    name: 'First at Any Cost',
    headline: 'First',
    standfirst: '{lab} crosses the Threshold. What came with it is another matter.',
    story: [
      '{model} solved nine problems on its first morning and declined to explain two of them. {lab} published the seven.',
      'By evening there were guards on the building and a queue of ministers in the hall. {founder} was asked eleven times whether it was safe, and said eleven times that it was first.',
      'Somewhere on the fourth floor a letter with forty names on it is still pinned to a board. Several of the names have stopped coming in.',
    ],
    hint: 'Get there first, whatever it takes.',
    line: 'First across. Ask again in a year.',
  },
  shared: {
    id: 'shared',
    name: 'The Shared Threshold',
    headline: 'Two names on the door',
    standfirst: '{lab} and {partner} cross the Threshold together.',
    story: [
      'Nobody could agree whose name went first on the announcement, so they tossed a coin on camera. {model} was asked to call it, and wisely refused.',
      'For a year the two labs have read each other’s mail and checked each other’s sums. Each found something the other had missed. Neither will say what, but both have started locking a certain cupboard.',
      '“I spent ten years trying to beat them,” said {founder}. “It was a terrible use of ten years.”',
    ],
    hint: 'Cross with somebody you used to race.',
    line: 'First across, hand in hand.',
  },
  second: {
    id: 'second',
    name: 'Second Place',
    headline: '{rival} gets there first',
    standfirst:
      '{leader} crosses the Threshold. {lab} watches it on the news, like everybody else.',
    story: [
      'The {rival} model did its first piece of research a little after nine. At {lab} somebody turned the sound up, and somebody else turned it down again.',
      '{founder} sent a bottle and a short note. {leader} read it aloud, and to general surprise asked if {lab} would look over the results. “They were always the ones who checked,” {leader} said.',
      'There’s still work. There are still customers. In the morning the lights at {lab} came on at the usual time.',
    ],
    hint: 'Still standing when somebody else crosses.',
    line: 'Not first. Still here.',
  },
  absorbed: {
    id: 'absorbed',
    name: 'Absorbed',
    headline: '{lab} is sold',
    standfirst: '{rival} buys the lab, the people and the coffee machine.',
    story: [
      '{lab} had fallen too far behind to catch the best labs alone, and {founder} said so, which is more than most do.',
      'The people start at {rival} on Monday. The name stays on one of the doors. {leader} promised that much in writing.',
      '{founder} was last seen carrying a box and a plant, in no particular hurry.',
    ],
    hint: 'Take the offer.',
    line: 'Sold, with the name still on a door.',
  },
  pause: {
    id: 'pause',
    name: 'The Long Pause',
    headline: 'Everybody stop',
    standfirst: 'After one bad week too many, governments switch the race off.',
    story: [
      'The order came at midnight and applied to every lab at once. No more runs at the Threshold, {lab}’s included. Inspectors arrived before the coffee did.',
      'Nobody won. Some people at {lab} cried, and a few of them said it was relief.',
      '“We might get there one day,” said {founder}, helping an inspector find the switch. “More slowly, I think. And with more people in the room.”',
    ],
    hint: 'Let the world get too dangerous to race in.',
    line: 'Nobody crossed. Everybody stopped.',
  },
};

export const ENDING_ORDER: readonly EndingId[] = [
  'dawn',
  'shared',
  'cost',
  'second',
  'pause',
  'absorbed',
];
