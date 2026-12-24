// An ending's words with this career's names in them, for the front page and the
// shared picture (race update R5).
import { ENDINGS, type EndingId, type EndingSpec } from '../../data/endings';
import { suitor } from '../../sim/danger';
import type { GameState } from '../../sim/state';
import { activeModel } from '../../sim/underwriting';

export function endingText(s: GameState, id: EndingId): EndingSpec {
  const over = s.race.over;
  const sold = s.events.log.filter((e) => e.type === 'LAB_SOLD').at(-1);
  const other =
    s.rivals[String(sold?.payload.rivalId ?? over?.by ?? '')] ??
    (id === 'absorbed' ? suitor(s) : undefined);
  const tokens: Record<string, string> = {
    lab: s.meta.bankName,
    founder: s.meta.founderName,
    model: activeModel(s).name,
    rival: other?.name ?? 'A rival lab',
    leader: other?.ceo || 'Its head',
    partner: s.rivals[over?.partner ?? '']?.name ?? 'another lab',
  };
  const fill = (t: string) => t.replace(/\{(\w+)\}/g, (whole, key: string) => tokens[key] ?? whole);
  const e = ENDINGS[id];
  return {
    ...e,
    headline: fill(e.headline),
    standfirst: fill(e.standfirst),
    story: e.story.map(fill),
  };
}
