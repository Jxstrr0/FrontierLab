// Leaderboard card on the Products floor (SIMULATION §16.12, §16.17): every
// lab's current model ranked by quality, your row highlighted, each rival with
// its leader's face, race style and mood, and the last thing the nearest ones
// said. Then a plain line on the market bar your model is judged against.
import { useState } from 'preact/hooks';
import { leaderboard } from '../../../sim/leaderboard';
import { priceHeadroom, qualityBar } from '../../../sim/underwriting';
import { Badge, Card, Portrait } from '../../components';
import { signedPct } from '../../format/format';
import { LeaderPortrait, moodText, styleName } from '../../rivals/RaceLeader';
import { useGame } from '../../store';
import { radarText } from './productSelectors';

/** Labs shown before "Show all"; your own row always shows. */
const SHORT_LIST = 6;
/** Quotes older than this many weeks are old news. */
const QUOTE_WEEKS = 26;

export function LeaderboardCard() {
  const s = useGame();
  const rows = leaderboard(s);
  const [all, setAll] = useState(false);
  const headroom = priceHeadroom(s) - 1;
  return (
    <Card class="pf-board">
      <p class="small">
        Customers judge your model against the best on the market. Today’s bar is{' '}
        <strong>{radarText(qualityBar(s))}</strong>, so your model lets you charge{' '}
        <strong class={headroom < 0 ? 'tone-bad' : ''}>{signedPct(headroom, 0)}</strong> versus the
        market price.
      </p>
      <ol class="pf-board-list" aria-label="Model leaderboard">
        {rows.map((r, i) => {
          if (!all && i >= SHORT_LIST && !r.you) return null;
          const rival = r.rivalId ? s.rivals[r.rivalId] : undefined;
          const said = rival?.race?.said;
          const about = rival && [rival.ceo, styleName(rival), moodText(s, rival)];
          return (
            <li class={`pf-board-row${r.you ? ' is-you' : ''}`}>
              <span class="pf-board-rank">{i + 1}</span>
              {rival ? (
                <LeaderPortrait rival={rival} size={34} />
              ) : (
                <Portrait avatar={s.meta.founderAvatar} size={34} />
              )}
              <span class="pf-board-text">
                <span class="pf-board-lab">
                  {r.lab} {r.you && <Badge tone="good">You</Badge>}
                </span>
                <span class="muted small">{r.model}</span>
                {about && <span class="muted small">{about.filter(Boolean).join(' · ')}</span>}
                {said && s.clock.week - said.week <= QUOTE_WEEKS && (
                  <span class="pf-board-said small">“{said.text}”</span>
                )}
              </span>
              <span class="pf-board-q">{radarText(r.quality)}</span>
            </li>
          );
        })}
      </ol>
      {rows.length > SHORT_LIST && (
        <button type="button" class="btn btn-secondary btn-block" onClick={() => setAll(!all)}>
          {all ? 'Show the leaders' : `Show all ${rows.length} labs`}
        </button>
      )}
    </Card>
  );
}
