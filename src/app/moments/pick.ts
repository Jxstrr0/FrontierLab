// Which of a week's news deserves the big card (SCREENS §21c). Pure, so it can
// be tested: loop.ts hands in the week's new events, shows the winner and lets
// the rest pass as ordinary messages.
import {
  GRAND_MILESTONES,
  MOMENT_TEXT as T,
  QUIET_MILESTONES,
  type MomentText,
} from '../../data/moments';
import { RACE_MILESTONES } from '../../data/raceWorld';
import type { NewsId } from '../../data/newsreader';
import { MILESTONES } from '../../data/milestones';
import type { GameEvent, GameState } from '../../sim/state';
import { money } from '../format/format';

/** Bigger news wins the week: 4 over, 3 trouble, 2 a milestone, 1 a good result. */
const RANK = { over: 4, bad: 3, grand: 2.5, good: 1 } as const;
const MILESTONE_BONUS = 1;

/** Events with a card of their own, given the message they would have shown. */
const EVENTS: Record<string, (line: string) => MomentText> = {
  MODEL_LAUNCHED: (line) => ({ tone: 'grand', ...T.model, line }),
  MODEL_TRAINED: (line) => ({ tone: 'good', ...T.trained, line }),
  RACE_LEAD_TAKEN: (line) => ({ tone: 'grand', ...T.lead, line }),
  RACE_LEAD_LOST: (line) => ({ tone: 'bad', ...T.passed, line }),
  FALLING_BEHIND: (line) => ({ tone: 'bad', ...T.behind, line }),
  FINAL_RUN_STARTED: (line) => ({ tone: 'grand', ...T.finalYours, line }),
  RIVAL_FINAL_STARTED: (line) => ({ tone: 'bad', ...T.finalTheirs, line }),
  THRESHOLD_YOURS: (line) => ({ tone: 'grand', ...T.crossed, line }),
  THRESHOLD_THEIRS: (line) => ({ tone: 'bad', ...T.crossedTheirs, line }),
  TENDER_WON: (line) => ({ tone: 'good', ...T.tender, line }),
  ACQUISITION_CLOSED: (line) => ({ tone: 'good', ...T.deal, line }),
  DATA_CENTER_OPENED: (line) => ({ tone: 'good', ...T.dataCenter, line }),
  COMPUTE_OUTAGE: (line) => ({ tone: 'bad', ...T.outage, line }),
  BANK_RUN: (line) => ({ tone: 'bad', ...T.rumours, line }),
};

export interface WeekNews {
  event: GameEvent;
  /** The message this event would show; '' when it has none. */
  text: string;
}

export interface Picked extends MomentText {
  /** What the newsreader says with it. */
  news?: NewsId;
  /** The event the card replaces, so its message isn't shown twice. */
  event?: GameEvent;
}

function milestone(s: GameState, e: GameEvent): MomentText | undefined {
  const spec = MILESTONES.find((m) => m.id === e.payload.id);
  if (!spec || QUIET_MILESTONES.has(spec.id)) return undefined;
  return {
    tone: GRAND_MILESTONES.has(spec.id) ? 'grand' : 'good',
    stamp: spec.id === 'first_branch' ? T.firstOffice : T.milestone,
    title: spec.title,
    line: spec.line.replace('{bank}', s.meta.bankName),
  };
}

function cardFor(s: GameState, n: WeekNews): MomentText | undefined {
  const e = n.event;
  if (e.type === 'MILESTONE') return milestone(s, e);
  if (e.type === 'RACE_MILESTONE') {
    const spec = RACE_MILESTONES.find((m) => m.id === e.payload.id);
    return (
      spec && {
        tone: e.payload.yours ? 'grand' : 'good',
        stamp: T.raceMilestone,
        title: spec.name,
        line: `${String(e.payload.lab)} got there. ${spec.change}`,
      }
    );
  }
  if (e.type === 'MODEL_LAUNCHED')
    return EVENTS[e.type]!(`${String(e.payload.name)} is out and serving customers.`);
  if (e.type === 'LICENCE_REVOKED')
    return {
      tone: 'bad',
      ...T.licence,
      line: `The regulator has paused new sign-ups for ${Number(e.payload.weeks)} weeks.`,
    };
  return n.text ? EVENTS[e.type]?.(n.text) : undefined;
}

/** The race's biggest news is read out too. */
function newsFor(e: GameEvent): NewsId | undefined {
  if (e.type === 'RIVAL_FINAL_STARTED') return 'finalTheirs';
  if (e.type === 'FINAL_RUN_STARTED') return 'finalYours';
  return e.type === 'RACE_MILESTONE'
    ? RACE_MILESTONES.find((m) => m.id === e.payload.id)?.id
    : undefined;
}

/** The first week on record that made money, on the week it closes. */
function firstProfit(s: GameState): MomentText | undefined {
  const last = s.history.weekly.at(-1);
  if (!last || last.week !== s.clock.week || !(last.netIncome > 0)) return undefined;
  // A lab in profit before keeps the quarter's milestone; old weeks drop off the record.
  if (s.milestones.first_profit !== undefined || last.week > s.history.weekly.length)
    return undefined;
  if (s.history.weekly.slice(0, -1).some((w) => w.netIncome > 0)) return undefined;
  const made = money(last.netIncome, s.settings.currency);
  return { tone: 'good', ...T.profit, line: `${s.meta.bankName} made ${made} this week.` };
}

/** The week's one big moment, or undefined for an ordinary week. */
export function pickMoment(s: GameState, news: WeekNews[]): Picked | undefined {
  if (s.flags.gameOver === 'absorbed') return undefined;
  if (s.flags.gameOver)
    return { tone: 'over', ...T.over, line: `${s.meta.bankName} can’t pay its bills.` };
  if (s.company.negativeCashWeeks === 1)
    return {
      tone: 'bad',
      ...T.red,
      line: 'Four weeks in the red with no credit ends the game.',
    };
  let best: Picked | undefined;
  let top = 0;
  for (const n of news) {
    const card = cardFor(s, n);
    if (!card) continue;
    // Your first office is the week's story whatever else happened.
    const rank =
      n.event.payload.id === 'first_branch'
        ? RANK.over
        : RANK[card.tone] + (n.event.type === 'MILESTONE' ? MILESTONE_BONUS : 0);
    if (rank > top) {
      top = rank;
      best = { ...card, event: n.event, news: newsFor(n.event) };
    }
  }
  return best ?? firstProfit(s);
}
