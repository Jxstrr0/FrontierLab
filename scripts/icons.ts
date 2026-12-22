// Generates the PWA / home-screen icons in public/icons/ from an
// SVG brand mark: "FL" printed in paper on New York's federal green, over an
// engraved rosette (ART_DIRECTION §1, City ink; an original design). The SVG is
// built here,
// then rasterised with Chromium through Playwright so the monogram uses the
// bundled Bodoni Moda face. The PNGs are committed; re-run only when the mark changes.
//
//   NODE_PATH=$(npm root -g) npx tsx scripts/icons.ts
//
// Playwright is not a project dependency: the script loads whichever copy is
// installed globally (or via NODE_PATH).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { rosettePaths } from '../src/art/guilloche';

const C = 256; // master canvas is 512×512 SVG units
const INK = '#214a3e';
const PAPER = '#f1f4ef';

/** The engraved mark at its natural size (outer radius ~232 of 512). */
function mark(): string {
  const ring = (radius: number, petals: number, depth: number, lines: number) =>
    rosettePaths(C, C, { radius, petals, depth }, lines, 720)
      .map((d) => `<path d="${d}"/>`)
      .join('');
  return `
    <g fill="none" stroke="${PAPER}" stroke-width="2.2" opacity="0.5">
      ${ring(214, 18, 0.16, 6)}
    </g>
    <circle cx="${C}" cy="${C}" r="166" fill="${INK}"/>
    <circle cx="${C}" cy="${C}" r="166" fill="none" stroke="${PAPER}" stroke-width="5"/>
    <circle cx="${C}" cy="${C}" r="155" fill="none" stroke="${PAPER}" stroke-width="1.6"/>
    <text x="${C}" y="${C + 60}" text-anchor="middle" font-family="Bodoni Moda" font-weight="900"
      font-size="178" letter-spacing="-8" fill="${PAPER}">FL</text>`;
}

/** Full-bleed green square with the mark scaled to `fill` of the width. */
function iconSvg(fill: number): string {
  const s = (fill * 256) / 232;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
    <rect width="512" height="512" fill="${INK}"/>
    <g transform="translate(${C} ${C}) scale(${s}) translate(${-C} ${-C})">${mark()}</g>
  </svg>`;
}

// name, pixel size, mark diameter as a share of the icon. Maskable icons
// keep the art inside the central 80% safe circle (W3C manifest "maskable").
const OUTPUTS: [string, number, number][] = [
  ['icon-192.png', 192, 1.06],
  ['icon-512.png', 512, 1.06],
  ['icon-maskable-512.png', 512, 0.86],
  ['apple-touch-icon.png', 180, 1.04],
];

/** The few Playwright calls used here (it isn't a dependency, so no types). */
interface Shot {
  setContent(html: string): Promise<void>;
  evaluate(fn: () => Promise<unknown>): Promise<unknown>;
  screenshot(o: { type: 'png' }): Promise<Buffer>;
  close(): Promise<void>;
}
interface Browser {
  newPage(o: { viewport: { width: number; height: number } }): Promise<Shot>;
  close(): Promise<void>;
}

async function main(): Promise<void> {
  const require = createRequire(import.meta.url);
  const { chromium } = require('playwright') as { chromium: { launch(): Promise<Browser> } };
  const font = readFileSync(
    require.resolve('@fontsource/bodoni-moda/files/bodoni-moda-latin-900-normal.woff2'),
  ).toString('base64');
  const outDir = new URL('../public/icons/', import.meta.url);
  mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  for (const [name, px, fill] of OUTPUTS) {
    const page = await browser.newPage({ viewport: { width: px, height: px } });
    await page.setContent(`<!doctype html><style>
      @font-face { font-family: 'Bodoni Moda'; font-weight: 900;
        src: url(data:font/woff2;base64,${font}) format('woff2'); }
      html, body { margin: 0; width: ${px}px; height: ${px}px; overflow: hidden; }
      svg { display: block; }
    </style><body>${iconSvg(fill)}</body>`);
    await page.evaluate(() =>
      document.fonts.ready.then(() => document.fonts.load("900 20px 'Bodoni Moda'")),
    );
    const png = await page.screenshot({ type: 'png' });
    writeFileSync(new URL(name, outDir), png);
    console.log(`public/icons/${name} (${png.length} bytes)`);
    await page.close();
  }
  await browser.close();
}

void main();
