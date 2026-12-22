// The menus are printed in each city's own ink ("City ink", tokens.css): words
// and buttons in it must stay readable on the paper in every city (WCAG AA).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CITIES } from '../../src/data/cities';

const css = readFileSync(new URL('../../src/app/styles/tokens.css', import.meta.url), 'utf8');
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const luminance = (c: number[]) => {
  const [r, g, b] = c.map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (a: number[], b: number[]) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
};
const mix = (a: number[], b: number[], share: number) =>
  a.map((v, i) => v * share + b[i]! * (1 - share));

/** The first (:root) value of a token. */
const token = (name: string) => css.match(new RegExp(`--${name}: ([^;]+);`))![1]!;

describe('city ink', () => {
  const paper = rgb(token('vault'));
  const [, accentShare, dark] = token('brass').match(/city-ink\) (\d+)%, (#\w{6})/)!;
  const [, bandShare] = token('vault-band').match(/city-ink\) (\d+)%/)!;

  it.each(Object.values(CITIES).map((c) => [c.name, c.ink] as const))(
    '%s reads on its own paper',
    (_name, ink) => {
      const accent = mix(rgb(ink), rgb(dark!), Number(accentShare) / 100);
      const band = mix(rgb(ink), paper, Number(bandShare) / 100);
      expect(contrast(accent, paper)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(accent, band)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(token('ivory-dim')), band)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(token('jade-text')), band)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(token('oxblood-text')), band)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(rgb(token('amber')), band)).toBeGreaterThanOrEqual(4.5);
    },
  );
});
