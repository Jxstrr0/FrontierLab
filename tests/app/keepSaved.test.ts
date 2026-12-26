// Saving between the weekly autosaves (src/app/saves/keepSaved.ts): it only
// ever moves the autosave forward.
import { describe, expect, it } from 'vitest';
import { slotMetaFor } from '../../src/app/saves';
import { isSuperseded } from '../../src/app/saves/autosave';
import { movesAutosaveOn, onExit } from '../../src/app/saves/keepSaved';
import { newGame } from '../../src/sim/newGame';

const lab = (bankName = 'Test Lab') => newGame({ seed: 1, cityId: 'cal', bankName });

describe('saving between the weekly autosaves', () => {
  it('writes an empty slot, or the same lab once something has changed', () => {
    const s = lab();
    const stored = { ...slotMetaFor('auto', s), savedAt: 100 };
    expect(movesAutosaveOn(s, 50, null)).toBe(true);
    expect(movesAutosaveOn(s, 200, stored)).toBe(true);
    expect(movesAutosaveOn(s, 50, stored)).toBe(false);
  });

  it('leaves the autosave alone for an older save or another lab', () => {
    const s = lab();
    s.clock.day = 30;
    const stored = { ...slotMetaFor('auto', s), savedAt: 100 };
    s.clock.day = 10;
    expect(movesAutosaveOn(s, 200, stored)).toBe(false);
    const other = lab('Other Lab');
    other.clock.day = 60;
    expect(movesAutosaveOn(other, 200, stored)).toBe(false);
  });

  it('leaves a save made after its own last change (another tab played on)', () => {
    const s = lab();
    s.clock.day = 30;
    expect(movesAutosaveOn(s, 200, { ...slotMetaFor('auto', s), savedAt: 300 })).toBe(false);
  });

  it('does not take a card from a clock that was ahead for a newer save', () => {
    const s = lab();
    const now = Date.now();
    const ahead = { ...slotMetaFor('auto', s), savedAt: now + 86_400_000 };
    expect(movesAutosaveOn(s, now, ahead)).toBe(true);
    expect(isSuperseded(now, ahead)).toBe(false);
    expect(isSuperseded(now - 200, { ...ahead, savedAt: now - 100 })).toBe(true);
  });

  it('tells two labs with the same name apart', () => {
    const mine = newGame({ seed: 1, cityId: 'cal' });
    const other = newGame({ seed: 2, cityId: 'cal' });
    other.clock.day = 70;
    expect(movesAutosaveOn(other, 200, { ...slotMetaFor('auto', mine), savedAt: 100 })).toBe(false);
  });
});

describe('Exit to title', () => {
  const at = (day: number, name?: string) => {
    const s = lab(name);
    s.clock.day = day;
    return s;
  };
  const card = (s: ReturnType<typeof lab>, savedAt: number) => ({
    ...slotMetaFor('auto', s),
    savedAt,
  });

  it('saves the lab the autosave holds', () => {
    expect(onExit(at(12), 200, 0, { auto: card(at(7), 100) })).toBe('save');
    expect(onExit(at(12), 200, 0, { auto: null })).toBe('save');
  });

  it('leaves the autosave alone after a look at another or an older lab', () => {
    const newest = card(at(420), 100);
    const old = card(at(70, 'Birch Lab'), 50);
    expect(onExit(at(70, 'Birch Lab'), 200, 0, { auto: newest, '1': old })).toBe('leave');
    // A tab left behind while another played on.
    expect(onExit(at(378), 200, 0, { auto: newest })).toBe('leave');
  });

  it('asks when decisions made there are in no slot', () => {
    const newest = card(at(420), 100);
    const s = at(70, 'Birch Lab');
    expect(onExit(s, 200, 200, { auto: newest, '1': card(s, 50) })).toBe('ask');
    expect(onExit(s, 200, 200, { auto: newest, '1': card(s, 250) })).toBe('leave');
  });
});
