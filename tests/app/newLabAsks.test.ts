// New game, Quick start and scenarios take over the autosave, so they ask
// whenever it holds a lab (src/app/saves/NewLabConfirm.tsx).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { slotMetaFor } from '../../src/app/saves';
import { newLabAsks } from '../../src/app/saves/NewLabConfirm';
import { newGame } from '../../src/sim/newGame';

describe('starting a new lab', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks when the autosave holds a lab, even if a slot was written later', () => {
    const items = new Map<string, string>();
    vi.stubGlobal('window', { localStorage: { getItem: (k: string) => items.get(k) ?? null } });
    expect(newLabAsks()).toBe(false);
    const meta = slotMetaFor('auto', newGame({ seed: 1, cityId: 'cal' }));
    items.set('frontierlab.meta.1', JSON.stringify({ ...meta, slot: '1', savedAt: 200 }));
    expect(newLabAsks()).toBe(false);
    items.set('frontierlab.meta.auto', JSON.stringify({ ...meta, savedAt: 100 }));
    expect(newLabAsks()).toBe(true);
  });
});
