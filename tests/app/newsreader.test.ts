// The newsreader: every line has its clip, no two share one, and the race's big
// news carries the right line.
import { existsSync } from 'node:fs';
import { expect, it } from 'vitest';
import { pickMoment } from '../../src/app/moments/pick';
import { ENDING_ORDER } from '../../src/data/endings';
import { NEWS } from '../../src/data/newsreader';
import { RACE_MILESTONES } from '../../src/data/raceWorld';
import { newGame } from '../../src/sim/newGame';
import type { GameEvent } from '../../src/sim/state';

it('has a clip for every ending, race milestone and final run', () => {
  const lines = Object.values(NEWS);
  expect(new Set(lines.map((l) => l.file)).size).toBe(lines.length);
  for (const l of lines) expect(existsSync(`public/voice/${l.file}.mp3`), l.file).toBe(true);
  for (const id of [...ENDING_ORDER, ...RACE_MILESTONES.map((m) => m.id)])
    expect(NEWS[id].text).not.toBe('');
});

it('reads the race news with its card, and nothing else', () => {
  const s = newGame({ seed: 1, cityId: 'cal' });
  const news = (type: string, payload: object) =>
    pickMoment(s, [{ event: { type, payload } as GameEvent, text: 'News.' }])?.news;
  expect(news('RACE_MILESTONE', { id: 'exam', lab: 'A lab', yours: false })).toBe('exam');
  expect(news('RIVAL_FINAL_STARTED', {})).toBe('finalTheirs');
  expect(news('FINAL_RUN_STARTED', {})).toBe('finalYours');
  expect(news('TENDER_WON', {})).toBeUndefined();
});
