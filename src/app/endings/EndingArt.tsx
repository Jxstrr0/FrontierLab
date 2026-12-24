// The engraving of an ending, as SVG (race update R5). Same paths as the shared
// picture (sharePicture.ts).
import { ENDING_ART, ENDING_ART_BOX } from '../../data/endingArt';
import type { EndingId } from '../../data/endings';

export function EndingArt(p: { id: EndingId; class?: string }) {
  const { w, h } = ENDING_ART_BOX;
  return (
    <svg
      class={`ending-art${p.class ? ` ${p.class}` : ''}`}
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      focusable="false"
    >
      {ENDING_ART[p.id].map((a) => (
        <path
          d={a.d}
          fill={a.fill === 'paper' ? 'var(--ending-paper)' : a.fill ? 'currentColor' : 'none'}
          fill-opacity={typeof a.fill === 'number' ? a.fill : 1}
          stroke={a.w ? 'currentColor' : 'none'}
          stroke-width={a.w}
          stroke-linejoin="round"
          stroke-linecap="round"
        />
      ))}
    </svg>
  );
}
