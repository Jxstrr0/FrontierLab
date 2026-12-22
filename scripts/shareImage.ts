// Makes the link-preview picture, public/og.jpg (1200 × 630): the name on paper
// beside three real city maps from the title screen, each in its own ink. Needs
// a built copy being served (npm run build && npm run preview) and Playwright,
// which isn't a project dependency (see icons.ts).
//
//   NODE_PATH=$(npm root -g) npx tsx scripts/shareImage.ts http://localhost:4173/
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { START_CITIES } from '../src/data/cities';

/** The cities shown, and which side of each map holds its landmark or towers. */
const SHOWN = [
  { city: 'nyc', side: 'left' },
  { city: 'par', side: 'right' },
  { city: 'tyo', side: 'right' },
];
const require = createRequire(import.meta.url);
/* eslint-disable @typescript-eslint/no-explicit-any -- Playwright has no types here */
const { chromium } = require('playwright') as { chromium: any };
const url = process.argv[2] ?? 'http://localhost:4173/';

async function main(): Promise<void> {
  const browser = await chromium.launch();
  const strips: string[] = [];
  for (const { city } of SHOWN) {
    const index = START_CITIES.indexOf(city);
    if (index < 0) throw new Error(`Not a start city: ${city}`);
    const page = await browser.newPage({
      viewport: { width: 470, height: 630 },
      deviceScaleFactor: 2,
      serviceWorkers: 'block',
      reducedMotion: 'reduce',
    });
    // Keep the live visit counters out of it.
    await page.route(/cloudflareinsights|posthog/, (r: any) => r.abort());
    await page.addInitScript((i: number) => {
      localStorage.setItem('frontierlab.coverCityIndex', String(i));
    }, index);
    await page.goto(url);
    await page.addStyleTag({
      content:
        '.title-side,.title-caption{display:none!important}.title-cover{inset:0!important;height:auto!important}',
    });
    // The map now fills the window: print it again at that size.
    await page.evaluate(() => dispatchEvent(new Event('resize')));
    await page.waitForTimeout(5000);
    await page.waitForSelector('.cover-printed');
    const shot = await page.screenshot({ type: 'jpeg', quality: 95 });
    strips.push(shot.toString('base64'));
    await page.close();
  }
  const font = readFileSync(
    require.resolve('@fontsource/bodoni-moda/files/bodoni-moda-latin-900-normal.woff2'),
  ).toString('base64');
  const ui = readFileSync(
    require.resolve('@fontsource/hanken-grotesk/files/hanken-grotesk-latin-500-normal.woff2'),
  ).toString('base64');
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><style>
    @font-face { font-family: B; src: url(data:font/woff2;base64,${font}); }
    @font-face { font-family: H; src: url(data:font/woff2;base64,${ui}); }
    body { margin: 0; display: flex; width: 1200px; height: 630px; background: #f1f4ef; }
    .words { flex: none; box-sizing: border-box; width: 498px; padding: 0 0 0 52px;
      display: flex; flex-direction: column; justify-content: center; }
    h1 { margin: 0; font: 98px/0.86 B; letter-spacing: -0.01em; color: #214a3e; }
    p { margin: 26px 0 0; font: 30px/1.3 H; color: #1b2422; }
    i { flex: 1; border-left: 3px solid #f1f4ef; background-size: cover; }
  </style>
  <div class="words"><h1>Frontier<br>Lab</h1><p>Found an AI lab.<br>Build an empire.</p></div>
  ${strips.map((s, i) => `<i style="background-image:url(data:image/jpeg;base64,${s});background-position:${SHOWN[i]!.side}"></i>`).join('')}`);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(500);
  writeFileSync(
    new URL('../public/og.jpg', import.meta.url),
    await page.screenshot({ type: 'jpeg', quality: 86 }),
  );
  await browser.close();
}

void main();
