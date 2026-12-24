// The race between labs in The Weekly Inference (race update R2, SIMULATION
// §16.17): turns this week's race events into stories. Templates in
// data/ledgerTemplatesRace.ts.
import { NEWS_PRIORITY as P } from '../config/balance';
import { RACE_TEMPLATES } from '../data/ledgerTemplatesRace';
import { compactMoney } from './incident/text';
import { num, str, type NewsContext, type Story } from './newsStory';

/** Stories about you lead the page; ones between rivals sit lower. */
const ABOUT_YOU = new Set([
  'RACE_LEAD_TAKEN',
  'RACE_LEAD_LOST',
  'RACE_CAUGHT',
  'RACE_PAUSED',
  'FALLING_BEHIND',
  'RESEARCHER_QUIT',
  'INVESTORS_WORRIED',
]);
/** The front page, whatever else happened. */
const FRONT_PAGE = new Set([
  'FINAL_RUN_STARTED',
  'RIVAL_FINAL_STARTED',
  'THRESHOLD_YOURS',
  'RACE_STOPPED',
  'THRESHOLD_THEIRS',
]);

export function raceStories(ctx: NewsContext): Story[] {
  const out: Story[] = [];
  for (const e of ctx.events) {
    const p = e.payload;
    const milestone = e.type === 'RACE_MILESTONE';
    const key = milestone ? `${e.type}_${str(p.id).toUpperCase()}` : e.type;
    if (!Object.hasOwn(RACE_TEMPLATES, key)) continue;
    out.push({
      key: key as keyof typeof RACE_TEMPLATES,
      subject: str(p.rivalId, e.type),
      tab: 'banking',
      icon: 'spark',
      priority:
        milestone || FRONT_PAGE.has(e.type)
          ? P.company + 40
          : ABOUT_YOU.has(e.type)
            ? P.company
            : P.companyRoutine,
      tokens: {
        lab: ctx.state.meta.bankName,
        bank: str(p.rival, 'A rival lab'),
        leader: str(p.leader) || 'Its head',
        model: str(p.model, 'The new model'),
        maker: str(p.lab, 'A lab'),
        yours: str(p.yours, 'your model'),
        name: str(p.name, 'A researcher'),
        quote: str(p.quote),
        weeks: String(num(p.weeks)),
        gap: num(p.gap).toFixed(1),
        price: compactMoney(num(p.price), ctx.state.settings.currency),
      },
    });
  }
  return out;
}
