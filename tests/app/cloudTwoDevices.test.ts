// Two devices on one cloud code (src/app/saves/cloud.ts): a device that is
// behind never replaces the other one's copy without the player choosing. The
// saves service is a stand-in here, and nothing goes on the network.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cloud } from '../../src/app/saves/cloud';
import { fingerprint, readCloudState } from '../../src/sim/save/cloudCode';

const CODE = 'K7QF2MXP9WCDHT4R';
const KEY = 'frontierlab.cloud';
const WAIT_MS = 60_000;
const RETRY_MS = 120_000;

let items: Map<string, string>;
/** What the service holds, and what it was asked. */
let up: { savedAt: number; code: string } | null;
let asked: string[];
let onLook: () => Promise<void> | void;
let onPut: () => void;
/** Events by name, so a test can put the page away. */
let events: Map<string, (() => void)[]>;
const fire = (name: string) => events.get(name)?.forEach((f) => f());

beforeEach(() => {
  vi.useFakeTimers();
  items = new Map();
  events = new Map();
  up = null;
  asked = [];
  onLook = () => {};
  onPut = () => {};
  const page = {
    addEventListener: (k: string, f: () => void) => events.set(k, [...(events.get(k) ?? []), f]),
    hidden: false,
    localStorage: {
      getItem: (k: string) => items.get(k) ?? null,
      setItem: (k: string, v: string) => void items.set(k, v),
    },
  };
  vi.stubGlobal('window', page);
  vi.stubGlobal('document', page);
  vi.stubGlobal('fetch', async (_url: string, o: RequestInit = {}) => {
    asked.push(o.method ?? 'GET');
    if (o.method === 'PUT') {
      up = JSON.parse(o.body as string);
      onPut();
      return new Response('{"ok":true}');
    }
    await onLook();
    return up ? new Response(JSON.stringify(up)) : new Response('{}', { status: 404 });
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A device that last sent `sent`, now with `mine` in its latest slot. */
function device(sent: string, mine: string) {
  items.set(KEY, JSON.stringify({ code: CODE, on: true, last: 1, fp: fingerprint(sent) }));
  const d = { mine, paused: vi.fn(), cloud: null as unknown as Cloud };
  d.cloud = new Cloud(async () => d.mine, d.paused);
  return d;
}
const other = (code: string) => (up = { savedAt: 5, code });
const quiet = (ms = WAIT_MS) => vi.advanceTimersByTimeAsync(ms);

describe('two devices on one cloud code', () => {
  it('sends over its own last copy, and to an empty code', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w20');
    d.cloud.soon();
    await quiet();
    expect(up!.code).toBe('FL1:w21');
    up = null;
    d.mine = 'FL1:w22';
    d.cloud.soon();
    await quiet();
    expect(up!.code).toBe('FL1:w22');
    expect(d.paused).not.toHaveBeenCalled();
  });

  it('pauses on a copy it never sent, and nothing gets past the pause', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w30');
    d.cloud.soon();
    await quiet();
    expect(up!.code).toBe('FL1:w30');
    expect(d.cloud.status()).toBe('Paused');
    expect(d.cloud.there).toEqual({ savedAt: 5, code: 'FL1:w30' });
    expect(d.paused).toHaveBeenCalledTimes(1);
    d.cloud.now();
    d.cloud.soon();
    fire('online');
    fire('pagehide');
    await quiet(RETRY_MS * 3);
    expect(asked).toEqual(['GET']);
  });

  it('asks before Back up now replaces the other copy too', async () => {
    const d = device('FL1:w20', 'FL1:w20');
    other('FL1:w30');
    d.cloud.now();
    await quiet(0);
    expect(up!.code).toBe('FL1:w30');
    expect(d.cloud.error).toBe('newer');
  });

  it('Keep this one replaces only the copy that was shown', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w30');
    d.cloud.now();
    await quiet(0);
    other('FL1:w31');
    d.cloud.keep();
    await quiet(0);
    expect(up!.code).toBe('FL1:w31');
    expect(d.cloud.there!.code).toBe('FL1:w31');
    d.cloud.keep();
    await quiet(0);
    expect(up!.code).toBe('FL1:w21');
    expect(d.cloud.error).toBe('');
  });

  it('Get that lab ends the pause, and the next save goes up', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w30');
    d.cloud.now();
    await quiet(0);
    d.cloud.adopt(CODE, 5, 'FL1:w30');
    expect(d.cloud.there).toBeNull();
    d.mine = 'FL1:w31';
    d.cloud.soon();
    await quiet();
    expect(up!.code).toBe('FL1:w31');
  });

  it('switching off and on looks again instead of staying paused', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w30');
    d.cloud.now();
    await quiet(0);
    d.cloud.setOn(false);
    expect(d.cloud.error).toBe('');
    other('FL1:w20');
    d.cloud.setOn(true);
    await quiet(0);
    expect(up!.code).toBe('FL1:w21');
  });

  it('sends nothing when the look fails, then tries again', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w20');
    onLook = () => {
      throw new TypeError('no answer');
    };
    d.cloud.now();
    await quiet(0);
    expect(asked).toEqual(['GET']);
    expect(d.cloud.error).toBe('failed');
    onLook = () => {};
    await quiet(RETRY_MS);
    expect(up!.code).toBe('FL1:w21');
    expect(d.cloud.error).toBe('');
  });

  it('looks before the send as the page closes', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w30');
    d.cloud.soon();
    fire('pagehide');
    await quiet(0);
    expect(asked).toEqual(['GET']);
    expect(up!.code).toBe('FL1:w30');
  });

  it('knows a copy that landed although its answer was lost', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w20');
    onPut = () => {
      throw new TypeError('connection lost');
    };
    d.cloud.now();
    await quiet(0);
    expect(up!.code).toBe('FL1:w21');
    // The page is opened again: only what was stored is known.
    onPut = () => {};
    const again = new Cloud(async () => 'FL1:w22');
    again.now();
    await quiet(0);
    expect(up!.code).toBe('FL1:w22');
    expect(readCloudState(items.get(KEY)!).tryFp).toBeUndefined();
  });

  it('drops a send that a restore overtook', async () => {
    const d = device('FL1:w20', 'FL1:w21');
    other('FL1:w20');
    onLook = () => d.cloud.adopt(CODE, 5, 'FL1:w30');
    d.cloud.now();
    await quiet(0);
    expect(asked).toEqual(['GET']);
  });

  it('two tabs share one cloud code', async () => {
    const a = new Cloud(async () => 'FL1:a');
    expect(a.state.on).toBe(false);
    const b = new Cloud(async () => 'FL1:a');
    b.setOn(true);
    await quiet(0);
    const code = b.state.code;
    a.setOn(true);
    await quiet(0);
    expect(code).not.toBeNull();
    expect(a.state.code).toBe(code);
    expect(readCloudState(items.get(KEY)!).code).toBe(code);
  });
});
