// The first download is the start screen only. One careless import can bring the
// whole simulation with it (it did: 290 KB instead of 90), so this follows the
// imports from main.tsx and fails if they reach the simulation's heavy files.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { expect, it } from 'vitest';

const TRIES = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];
const onlyTypes = (what: string) =>
  /^\{/.test(what) &&
  what
    .replace(/[{}]/g, '')
    .split(',')
    .every((name) => !name.trim() || /^\s*type /.test(name));

function importsOf(file: string): string[] {
  const found: string[] = [];
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(
    /^(?:import|export)\s+(type\s+)?([^;']*?)(?:from\s+)?'(\.[^']+)';/gm,
  )) {
    if (m[1] || onlyTypes(m[2]!.trim())) continue;
    const base = resolve(dirname(file), m[3]!);
    const hit = TRIES.map((t) => base + t).find((f) => existsSync(f) && statSync(f).isFile());
    if (hit && /\.tsx?$/.test(hit)) found.push(hit);
  }
  return found;
}

it('the start screen loads without the simulation', () => {
  const seen = new Set([resolve('src/main.tsx')]);
  for (const file of seen) for (const next of importsOf(file)) seen.add(next);
  const files = [...seen].map((f) => relative('.', f));
  expect(files).toContain('src/app/title/TitleScreen.tsx');
  const heavy = ['newGame', 'engine', 'hq', 'incidents', 'save/serialize', 'save/migrations'];
  expect(files.filter((f) => heavy.some((h) => f === `src/sim/${h}.ts`))).toEqual([]);
});
