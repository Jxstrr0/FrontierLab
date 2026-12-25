// Saving between the weekly autosaves (src/app/saves/keepSaved.ts): it only
// ever moves the autosave forward.
import { describe, expect, it } from 'vitest';
import { slotMetaFor } from '../../src/app/saves';
import { movesAutosaveOn } from '../../src/app/saves/keepSaved';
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
});
