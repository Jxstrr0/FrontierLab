// What the newsreader reads out (CONTENT §15e): one line per ending, race
// milestone and final run. The clips are public/voice/<file>.mp3; the words are
// shown while an ending is read. A changed line needs a new clip under a new file
// name, because phones keep the old one.
import type { EndingId } from './endings';
import type { RaceMilestoneId } from './raceWorld';

export type NewsId = EndingId | RaceMilestoneId | 'finalTheirs' | 'finalYours';

export interface NewsLine {
  file: string;
  text: string;
}

export const NEWS: Record<NewsId, NewsLine> = {
  dawn: {
    file: 'fl-news-0001',
    text: 'Good morning. It works, and it’s kind. At six o’clock a model asked permission to try something, and somebody read the request twice before saying yes. They were not the fastest. They were first, and that turned out to be a different thing.',
  },
  shared: {
    file: 'fl-news-0002',
    text: 'Good morning. Two names on the door today. For a year two rival labs have read each other’s mail and checked each other’s sums. This morning they crossed the Threshold together. Nobody could agree whose name went first.',
  },
  cost: {
    file: 'fl-news-0003',
    text: 'Good morning. They are first. The model solved nine problems before breakfast, and declined to explain two of them. The founder was asked eleven times whether it was safe, and said eleven times that it was first.',
  },
  second: {
    file: 'fl-news-0004',
    text: 'Good morning. Somebody else got there first. Across town they watched it on the news, like everybody. One person turned the sound up, and another turned it down again. In the morning, the lights came on at the usual time.',
  },
  pause: {
    file: 'fl-news-0005',
    text: 'Good evening. Everybody stop. That was the order, and it came at midnight, to every lab at once. Nobody won. Some people cried, and a few of them said it was relief. We might get there one day. More slowly, and with more people in the room.',
  },
  absorbed: {
    file: 'fl-news-0006',
    text: 'Good afternoon. A lab has been sold. The people start at their new desks on Monday, and the name stays on one of the doors. The founder was last seen carrying a box and a plant, in no particular hurry.',
  },
  colleague: {
    file: 'fl-news-0007',
    text: 'A model has done a full day’s office work, and nobody noticed until it asked for time off.',
  },
  exam: {
    file: 'fl-news-0008',
    text: 'A model has passed every professional exam there is, in one sitting. It politely corrected two of them.',
  },
  quickening: {
    file: 'fl-news-0009',
    text: 'Models are now helping to build models. Other labs have cancelled their holidays.',
  },
  finalTheirs: {
    file: 'fl-news-0010',
    text: 'A rival lab has begun its final run. Anybody who wants to be there first had better hurry.',
  },
  finalYours: {
    file: 'fl-news-0011',
    text: 'The lights are on all night, and every machine is running. The final run has begun.',
  },
};
