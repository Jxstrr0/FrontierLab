// The picture of an ending to share (race update R5): the engraving, the
// ending's name, the lab and four numbers on newsprint, drawn on a canvas in
// the game's own fonts. Made on this device; nothing is uploaded.
import { ENDING_ART, ENDING_ART_BOX } from '../../data/endingArt';
import type { EndingId, EndingSpec } from '../../data/endings';

const W = 1080;
const H = 1350;
const M = 72;
const PAPER = '#efe9dd';
const INK = '#22252b';
const DISPLAY = '"Bodoni Moda", Georgia, serif';
const TEXT = '"Hanken Grotesk", system-ui, sans-serif';

export interface PictureFacts {
  lab: string;
  years: string;
  facts: { label: string; value: string }[];
}

/** Shrinks a line of type until it fits. */
function fit(c: CanvasRenderingContext2D, text: string, width: number, px: number, font: string) {
  let size = px;
  do {
    c.font = `${font.replace('{}', `${size}px`)}`;
    size -= 2;
  } while (c.measureText(text).width > width && size > 20);
}

export async function drawEnding(
  id: EndingId,
  text: EndingSpec,
  p: PictureFacts,
): Promise<HTMLCanvasElement> {
  await Promise.all([
    document.fonts.load(`900 90px ${DISPLAY}`),
    document.fonts.load(`600 34px ${TEXT}`),
    document.fonts.load(`400 34px ${TEXT}`),
  ]).catch(() => undefined);
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const c = canvas.getContext('2d')!;
  c.fillStyle = PAPER;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = c.fillStyle = INK;
  c.lineWidth = 3;
  c.strokeRect(36, 36, W - 72, H - 72);
  c.lineWidth = 1;
  c.strokeRect(46, 46, W - 92, H - 92);
  c.textAlign = 'center';

  // Masthead between double rules.
  const rule = (y: number, w: number) => {
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(M, y);
    c.lineTo(W - M, y);
    c.stroke();
  };
  rule(92, 4);
  rule(99, 1);
  fit(c, 'The Weekly Inference', W - 2 * M, 84, `900 {} ${DISPLAY}`);
  c.fillText('The Weekly Inference', W / 2, 176);
  rule(204, 1);
  rule(211, 4);

  // The engraving.
  const scale = (W - 2 * M) / ENDING_ART_BOX.w;
  c.save();
  c.translate(M, 250);
  c.scale(scale, scale);
  c.lineJoin = c.lineCap = 'round';
  for (const a of ENDING_ART[id]) {
    const path = new Path2D(a.d);
    if (a.fill !== undefined) {
      c.globalAlpha = typeof a.fill === 'number' ? a.fill : 1;
      c.fillStyle = a.fill === 'paper' ? PAPER : INK;
      c.fill(path);
      c.globalAlpha = 1;
    }
    if (a.w) {
      c.lineWidth = a.w;
      c.stroke(path);
    }
  }
  c.restore();

  c.fillStyle = INK;
  fit(c, text.name, W - 2 * M, 104, `900 {} ${DISPLAY}`);
  c.fillText(text.name, W / 2, 862);
  c.font = `400 36px ${TEXT}`;
  c.fillText(text.line, W / 2, 922);
  rule(964, 1);
  fit(c, p.lab, W - 2 * M, 52, `600 {} ${TEXT}`);
  c.fillText(p.lab, W / 2, 1030);
  c.font = `400 32px ${TEXT}`;
  c.fillText(p.years, W / 2, 1076);

  const col = (W - 2 * M) / p.facts.length;
  p.facts.forEach((f, i) => {
    const x = M + col * (i + 0.5);
    fit(c, f.value, col - 24, 54, `900 {} ${DISPLAY}`);
    c.fillText(f.value, x, 1172);
    c.font = `400 26px ${TEXT}`;
    c.fillText(f.label, x, 1212);
  });
  rule(1244, 1);
  c.font = `600 28px ${TEXT}`;
  c.fillText('Frontier Lab · frontierlab.longlight.games', W / 2, 1284);
  return canvas;
}

/** Shares the picture through the phone's sheet where it takes files, else saves it. */
export async function shareEnding(
  canvas: HTMLCanvasElement,
  name: string,
): Promise<'shared' | 'saved'> {
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/png'));
  if (!blob) throw new Error('No picture');
  const file = new File([blob], `frontier-lab-${name}.png`, { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    await navigator.share({ files: [file] });
    return 'shared';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'saved';
}
