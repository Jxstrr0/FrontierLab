// Restore from cloud goes into the autosave (src/app/saves/SavesScreen.tsx), so
// it asks whenever a lab is there to lose, however alike the two labs look.
import { describe, expect, it } from 'vitest';
import { slotMetaFor } from '../../src/app/saves';
import { asksBeforeCloud } from '../../src/app/saves/SavesScreen';
import { newGame } from '../../src/sim/newGame';

describe('Restore from cloud', () => {
  it('asks when the autosave holds a lab, even an earlier week of one with the same name', () => {
    // Two Quick start labs: both are called Frontier Lab.
    const here = newGame({ seed: 1, cityId: 'cal' });
    const cloud = newGame({ seed: 2, cityId: 'cal' });
    here.clock.day = 35;
    cloud.clock.day = 70;
    const auto = slotMetaFor('auto', here);
    expect(auto.bankName).toBe(slotMetaFor('auto', cloud).bankName);
    expect(asksBeforeCloud(false, auto)).toBe(true);
  });

  it('asks in a game, and goes straight in from the title with no autosave', () => {
    expect(asksBeforeCloud(true, null)).toBe(true);
    expect(asksBeforeCloud(false, null)).toBe(false);
  });
});
