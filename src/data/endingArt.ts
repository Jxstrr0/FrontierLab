// The engraving on each ending's front page and shared picture (race update R5,
// ART_DIRECTION §6): line work in a 320 × 170 box, as plain paths so the page
// (SVG) and the shared picture (canvas) draw exactly the same thing.
import type { EndingId } from './endings';

export interface ArtPath {
  d: string;
  /** Stroke width; none when only filled. */
  w?: number;
  /** Filled with ink at this strength (1 solid), or with the paper. */
  fill?: number | 'paper';
}

export const ENDING_ART_BOX = { w: 320, h: 170 } as const;
const GROUND = 140;

/** Parallel hatching over a box, `gap` apart, leaning by `lean`. */
function hatch(x: number, y: number, w: number, h: number, gap: number, lean = 0): string {
  let d = '';
  for (let i = gap; i < w; i += gap) d += `M${x + i} ${y}L${x + i - lean} ${y + h}`;
  return d;
}

/** A building on the ground line: paper body, inked edge, a shaded side and rows of windows. */
function tower(
  x: number,
  w: number,
  h: number,
  top: 'flat' | 'point' | 'step' = 'flat',
): ArtPath[] {
  const y = GROUND - h;
  const roof =
    top === 'point'
      ? `L${x + w / 2} ${y - w * 0.7}`
      : top === 'step'
        ? `L${x + w * 0.2} ${y}L${x + w * 0.2} ${y - 9}L${x + w * 0.8} ${y - 9}L${x + w * 0.8} ${y}`
        : '';
  let windows = '';
  for (let r = y + 9; r < GROUND - 8; r += 10)
    for (let c = x + 5; c < x + w * 0.6 - 2; c += 7) windows += `M${c} ${r}v4`;
  return [
    {
      d: `M${x} ${GROUND}L${x} ${y}${roof}L${x + w} ${y}L${x + w} ${GROUND}Z`,
      w: 1.4,
      fill: 'paper',
    },
    { d: hatch(x + w * 0.62, y + 1, w * 0.38, h - 1, 2.6), w: 0.7 },
    { d: windows, w: 1.8 },
  ];
}

/** Lines of sky, broken around (cx, cy) by `clear`. */
function sky(cx: number, cy: number, clear: number, from = 12, to = 128, gap = 7): ArtPath {
  let d = '';
  for (let y = from; y < to; y += gap) {
    const dy = Math.abs(y - cy);
    const half = dy < clear ? Math.sqrt(clear * clear - dy * dy) : 0;
    d += half
      ? `M10 ${y}L${(cx - half).toFixed(1)} ${y}M${(cx + half).toFixed(1)} ${y}L310 ${y}`
      : `M10 ${y}L310 ${y}`;
  }
  return { d, w: 0.6 };
}

function rays(cx: number, cy: number, r1: number, r2: number, n: number, from = Math.PI): ArtPath {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a = from + ((2 * Math.PI - from) * i) / n;
    const long = i % 2 ? r2 * 0.82 : r2;
    d += `M${(cx + r1 * Math.cos(a)).toFixed(1)} ${(cy + r1 * Math.sin(a)).toFixed(1)}L${(cx + long * Math.cos(a)).toFixed(1)} ${(cy + long * Math.sin(a)).toFixed(1)}`;
  }
  return { d, w: 1.1 };
}

const circle = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

const ground: ArtPath[] = [
  { d: `M6 ${GROUND}H314`, w: 2 },
  { d: `M16 ${GROUND + 6}H304M34 ${GROUND + 12}H286M60 ${GROUND + 18}H262`, w: 0.7 },
];

const flag = (x: number, y: number): ArtPath[] => [
  { d: `M${x} ${y}v-26`, w: 1.6 },
  { d: `M${x} ${y - 26}l20 6l-20 7Z`, w: 1, fill: 1 },
];

export const ENDING_ART: Record<EndingId, ArtPath[]> = {
  // The sun clears the skyline.
  dawn: [
    rays(160, 104, 42, 150, 26),
    { d: circle(160, 104, 34), w: 1.6, fill: 'paper' },
    { d: circle(160, 104, 27), w: 0.7 },
    ...tower(18, 32, 62, 'step'),
    ...tower(56, 26, 40),
    ...tower(212, 30, 46, 'step'),
    ...tower(248, 24, 66, 'point'),
    ...tower(278, 28, 34),
    ...tower(136, 48, 26, 'step'),
    ...flag(160, 105),
    ...ground,
  ],
  // The same sun, blacked out, over one tower far taller than the rest.
  cost: [
    sky(204, 52, 40),
    rays(204, 52, 33, 48, 30, 0),
    { d: circle(204, 52, 28), w: 1.6, fill: 1 },
    { d: circle(212, 46, 25), fill: 0.55 },
    ...tower(22, 30, 30),
    ...tower(58, 24, 22, 'step'),
    ...tower(108, 40, 112, 'point'),
    ...tower(232, 26, 26),
    ...tower(264, 34, 34, 'step'),
    ...flag(128, 1 + 28),
    ...ground,
  ],
  // Two towers, one bridge, the sun between them.
  shared: [
    rays(160, 74, 26, 60, 28, 0),
    { d: circle(160, 74, 20), w: 1.6, fill: 'paper' },
    ...tower(72, 38, 92, 'step'),
    ...tower(210, 38, 92, 'step'),
    { d: 'M110 98H210V108H110Z', w: 1.4, fill: 'paper' },
    {
      d: `M110 108Q160 ${GROUND + 2} 210 108M122 108v9M136 108v15M150 108v18M170 108v18M184 108v15M198 108v9`,
      w: 1,
    },
    { d: 'M148 98v-9M146 91h4M172 98v-9M170 91h4M150 92L170 92', w: 1.6 },
    ...tower(20, 34, 34),
    ...tower(268, 34, 30),
    ...ground,
  ],
  // Somebody else's flag on the far hill; your windows still lit.
  second: [
    sky(238, 58, 22),
    { d: `M150 ${GROUND}Q196 70 238 62Q284 74 312 ${GROUND}Z`, w: 1.4, fill: 'paper' },
    {
      d: 'M196 90l-12 40M210 80l-12 52M224 72l-9 62M250 74l10 60M266 84l12 48M282 98l10 34',
      w: 0.7,
    },
    ...flag(238, 62),
    { d: circle(258, 34, 0.1), w: 0.1 },
    ...tower(34, 44, 62, 'step'),
    ...tower(84, 30, 36),
    ...ground,
  ],
  // An open door, a box and a plant.
  absorbed: [
    { d: `M92 ${GROUND}V34H188V${GROUND}`, w: 1.6, fill: 'paper' },
    { d: hatch(92, 34, 96, GROUND - 34, 4), w: 0.5 },
    { d: `M106 ${GROUND}V48H174V${GROUND}Z`, w: 1.4, fill: 'paper' },
    { d: `M106 ${GROUND}V48L142 60V${GROUND + 8}Z`, w: 1.4, fill: 'paper' },
    { d: 'M112 72L134 78V88L112 82Z', w: 1.2, fill: 1 },
    { d: circle(136, 104, 2), fill: 1 },
    { d: `M206 ${GROUND + 4}V110H258V${GROUND + 4}Z`, w: 1.4, fill: 'paper' },
    { d: `M206 110L216 100H268L258 110M268 100V${GROUND - 6}L258 ${GROUND + 4}`, w: 1.4 },
    { d: hatch(259, 108, 9, 28, 2.4), w: 0.6 },
    { d: 'M222 118h20v8h-20Z', w: 1 },
    {
      d: 'M236 100V74M236 88Q222 86 220 74Q234 74 236 86M236 82Q250 80 253 66Q238 67 236 80M236 76Q230 66 236 56Q243 66 236 76',
      w: 1.4,
    },
    ...ground,
  ],
  // A barrier across the road and a stopped clock.
  pause: [
    sky(160, 54, 40),
    { d: circle(160, 54, 34), w: 1.8, fill: 'paper' },
    { d: circle(160, 54, 29), w: 0.7 },
    { d: 'M160 28v5M160 75v5M134 54h5M181 54h5M160 54V36M160 54L172 60', w: 2 },
    { d: `M154 88V${GROUND}M166 88V${GROUND}`, w: 1.4 },
    { d: 'M34 108H286V120H34Z', w: 1.4, fill: 'paper' },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ d: `M${46 + i * 42} 120l12 -12h14l-12 12Z`, fill: 1 })),
    { d: `M48 120V${GROUND}M272 120V${GROUND}M40 ${GROUND}h16M264 ${GROUND}h16`, w: 2 },
    ...ground,
  ],
};
