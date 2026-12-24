// The race between labs in The Weekly Inference (race update R2, SIMULATION
// §16.17): turns this week's race events into stories. Templates in
// data/ledgerTemplatesRace.ts.
import { NEWS_PRIORITY as P } from '../config/balance';
import { RACE_TEMPLATES } from '../data/ledgerTemplatesRace';
import { num, str, type NewsContext, type Story } from './newsStory';

/** Stories about you lead the page; ones between rivals sit lower. */
const ABOUT_YOU = new Set(['RACE_LEAD_TAKEN', 'RACE_LEAD_LOST', 'RACE_CAUGHT', 'RACE_PAUSED']);

export function raceStories(ctx: NewsContext): Story[] {
  const out: Story[] = [];
  for (const e of ctx.events) {
    if (!Object.hasOwn(RACE_TEMPLATES, e.type)) continue;
    const p = e.payload;
    out.push({
      key: e.type as keyof typeof RACE_TEMPLATES,
      subject: str(p.rivalId, e.type),
      tab: 'banking',
      icon: 'spark',
      priority: ABOUT_YOU.has(e.type) ? P.company : P.companyRoutine,
      tokens: {
        lab: ctx.state.meta.bankName,
        bank: str(p.rival, 'A rival lab'),
        leader: str(p.leader) || 'Its head',
        model: str(p.model, 'The new model'),
        yours: str(p.yours, 'your model'),
        name: str(p.name, 'A researcher'),
        quote: str(p.quote),
        weeks: String(num(p.weeks)),
      },
    });
  }
  return out;
}
