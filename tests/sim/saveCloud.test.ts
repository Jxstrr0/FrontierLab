// Cloud backup's pure parts (src/sim/save/cloudCode.ts) and the storage hooks
// it uses: the cloud code, its settings on this device, and a stored slot
// turned into a save code that importCode takes, exactly like Create save code.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cleanCloudCode,
  fingerprint,
  newCloudCode,
  readCloudState,
  showCloudCode,
  slotToCode,
} from '../../src/sim/save/cloudCode';
import { loadCloudText, saveCloudText } from '../../src/sim/save/cloudStore';
import { exportCode, importCode } from '../../src/sim/save/serialize';
import { onSlotWritten, readSlotRaw } from '../../src/sim/save/storage';
import { saveToSlot } from '../../src/sim/save/saveSlot';
import { resetSlotStore } from '../../src/sim/save/slotData';
import { runScript } from '../helpers/scenario';

describe('cloud code', () => {
  it('makes 16 unambiguous letters and numbers', () => {
    for (let i = 0; i < 50; i++) {
      const c = newCloudCode();
      expect(c).toMatch(/^[2-9A-HJKMNP-Z]{16}$/);
      expect(cleanCloudCode(c)).toBe(c);
    }
  });

  it('reads a typed code with dashes, spaces and small letters', () => {
    expect(cleanCloudCode(' k7qf-2mxp 9wcd-ht4r ')).toBe('K7QF2MXP9WCDHT4R');
    expect(showCloudCode('K7QF2MXP9WCDHT4R')).toBe('K7QF-2MXP-9WCD-HT4R');
  });

  it('turns away anything that is not a cloud code', () => {
    for (const bad of [
      '',
      'K7QF2MXP9WCDHT4',
      'K7QF2MXP9WCDHT4RX',
      'O1IL2MXP9WCDHT4R',
      null,
      42,
      {},
    ]) {
      expect(cleanCloudCode(bad)).toBeNull();
    }
  });

  it('reads odd or broken settings as off with no code', () => {
    const off = { code: null, on: false, last: 0, fp: '' };
    for (const raw of [null, '', 'not json', '[]', '"x"', '{"on":"yes","code":"<b>","last":-5}']) {
      expect(readCloudState(raw)).toEqual(off);
    }
    expect(
      readCloudState('{"on":true,"code":"k7qf-2mxp-9wcd-ht4r","last":5,"fp":"ab<cd"}'),
    ).toEqual({ code: 'K7QF2MXP9WCDHT4R', on: true, last: 5, fp: 'abcd' });
  });

  it('fingerprints tell copies apart', () => {
    expect(fingerprint('FL1:a')).toBe(fingerprint('FL1:a'));
    expect(fingerprint('FL1:a')).not.toBe(fingerprint('FL1:b'));
    expect(fingerprint('x')).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe('cloud copy of a slot', () => {
  let items: Map<string, string>;
  beforeEach(() => {
    items = new Map();
    vi.stubGlobal('window', {
      localStorage: {
        getItem: (k: string) => items.get(k) ?? null,
        setItem: (k: string, v: string) => void items.set(k, v),
        removeItem: (k: string) => void items.delete(k),
      },
    });
    resetSlotStore();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('is the same save code Create save code gives, and loads back', async () => {
    const s = runScript(20);
    await saveToSlot('1', s);
    const raw = await readSlotRaw('1');
    expect(raw).not.toBeNull();
    const code = slotToCode(raw!);
    expect(code).toBe(exportCode(s));
    expect(importCode(code!)).toEqual(s);
  });

  it('is nothing for an empty or damaged slot', async () => {
    expect(await readSlotRaw('2')).toBeNull();
    await saveToSlot('2', runScript(5));
    items.set('frontierlab.save.2', items.get('frontierlab.save.2')!.slice(0, -3) + 'abc');
    expect(await readSlotRaw('2')).toBeNull();
    expect(slotToCode('not a slot')).toBeNull();
  });

  it('hears about every save that lands', async () => {
    const heard = vi.fn();
    onSlotWritten(heard);
    await saveToSlot('3', runScript(5));
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it('keeps the cloud settings on this device under their own key, never in a save', async () => {
    saveCloudText('{"on":true,"code":"K7QF2MXP9WCDHT4R"}');
    expect(loadCloudText()).toBe('{"on":true,"code":"K7QF2MXP9WCDHT4R"}');
    expect(items.has('frontierlab.cloud')).toBe(true);
    await saveToSlot('1', runScript(5));
    const code = slotToCode((await readSlotRaw('1'))!)!;
    expect(JSON.stringify(importCode(code))).not.toContain('K7QF2MXP9WCDHT4R');
  });
});
