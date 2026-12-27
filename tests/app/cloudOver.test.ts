// Two devices that send in the same moment (src/app/saves/cloud.ts): each send names the copy
// it means to replace (`over`), so the service refuses the later one, and the player is asked
// only when the copy up there really came from another device. Nothing goes on the network.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Cloud } from '../../src/app/saves/cloud';
import { fingerprint, readCloudState } from '../../src/sim/save/cloudCode';
import { savesService, type Service } from './savesService';

const CODE = 'K7QF2MXP9WCDHT4R';
const KEY = 'frontierlab.cloud';
const WAIT_MS = 60_000;

type Store = Map<string, string>;
let service: Service;
/** The storage in use: each device has its own, two tabs share one. */
let items: Store;
let asked: string[];
let events: Map<string, (() => void)[]>;
/** Runs just before / after the service handles the next PUT, once. */
let beforePut: (() => Promise<void>) | null;
let afterPut: (() => void) | null;
/** Drops `receivedAt` from every answer, as a very old copy would. */
let noTime: boolean;

/** Requests the service is working on. */
let serving = 0;
/** Lets every waiting promise finish: a while with nothing being served. */
async function settle() {
  for (let calm = 0; calm < 40; calm = serving ? 0 : calm + 1)
    await new Promise((r) => setImmediate(r));
}
async function later(ms = WAIT_MS) {
  vi.advanceTimersByTime(ms);
  await settle();
}
/** One request to the service; its clock moves on a little each time. */
async function serve(method: string, body?: string) {
  vi.setSystemTime(Date.now() + 5);
  serving++;
  try {
    return await service(method, body);
  } finally {
    serving--;
  }
}
const there = async () => (await (await serve('GET')).json()) as { code: string };
const otherSends = async (code: string) => {
  await serve('PUT', JSON.stringify({ savedAt: Date.now(), code }));
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'Date'] });
  service = savesService();
  items = new Map();
  events = new Map();
  asked = [];
  beforePut = afterPut = null;
  noTime = false;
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
    const method = o.method ?? 'GET';
    asked.push(method);
    if (method === 'PUT') {
      const first = beforePut;
      beforePut = null;
      await first?.();
    }
    const r = await serve(method, o.body as string);
    if (method === 'PUT') {
      const then = afterPut;
      afterPut = null;
      then?.();
    }
    if (!noTime || !r.ok) return r;
    const d = (await r.json()) as Record<string, unknown>;
    delete d.receivedAt;
    return new Response(JSON.stringify(d));
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function device(mine: string, sent = '') {
  items.set(KEY, JSON.stringify({ code: CODE, on: true, last: 1, fp: sent && fingerprint(sent) }));
  return open(mine);
}
/** Opens the game on the storage there is. */
function open(mine: string) {
  const d = { mine, paused: vi.fn(), cloud: null as unknown as Cloud };
  d.cloud = new Cloud(async () => d.mine, d.paused);
  return d;
}
const lostAnswer = () => {
  throw new TypeError('connection lost');
};

describe('two devices sending in the same moment', () => {
  it('the later one is refused, looks again and asks', async () => {
    await otherSends('FL1:w20');
    const d = device('FL1:w21', 'FL1:w20');
    beforePut = () => otherSends('FL1:w30');
    d.cloud.soon();
    await later();
    expect((await there()).code).toBe('FL1:w30');
    expect(d.cloud.there?.code).toBe('FL1:w30');
    expect(d.cloud.status()).toBe('Paused');
    expect(d.paused).toHaveBeenCalledTimes(1);
    await later(WAIT_MS * 10);
    expect(asked).toEqual(['GET', 'PUT', 'GET']);
  });

  it('the same goes for the first copy ever under a code', async () => {
    const d = device('FL1:w21');
    beforePut = () => otherSends('FL1:w30');
    d.cloud.setOn(true);
    await settle();
    expect((await there()).code).toBe('FL1:w30');
    expect(d.cloud.error).toBe('newer');
  });

  it('Keep this one shows a copy that arrives as it sends', async () => {
    await otherSends('FL1:w30');
    const d = device('FL1:w21', 'FL1:w20');
    d.cloud.now();
    await settle();
    beforePut = () => otherSends('FL1:w31');
    d.cloud.keep();
    await settle();
    expect((await there()).code).toBe('FL1:w31');
    expect(d.cloud.there?.code).toBe('FL1:w31');
    d.cloud.keep();
    await settle();
    expect((await there()).code).toBe('FL1:w21');
    expect(d.cloud.error).toBe('');
  });

  it('a send as the page is put away is refused too', async () => {
    await otherSends('FL1:w20');
    const d = device('FL1:w21', 'FL1:w20');
    beforePut = () => otherSends('FL1:w30');
    d.cloud.soon();
    events.get('pagehide')!.forEach((f) => f());
    await settle();
    expect((await there()).code).toBe('FL1:w30');
    expect(d.cloud.error).toBe('newer');
  });
});

describe('no false alarms', () => {
  it('ordinary play is one look and one send', async () => {
    const d = device('FL1:w20');
    d.cloud.soon();
    await later();
    d.mine = 'FL1:w21';
    d.cloud.soon();
    await later();
    expect(asked).toEqual(['GET', 'PUT', 'GET', 'PUT']);
    expect((await there()).code).toBe('FL1:w21');
    expect(readCloudState(items.get(KEY)!).tries).toBeUndefined();
  });

  it('a copy sent as the page closed lands late, after the game is open again', async () => {
    await otherSends('FL1:w20');
    const closing = device('FL1:w21', 'FL1:w20');
    // w21 is on its way when the page goes: it lands only once the next page has looked.
    let land = () => {};
    beforePut = () => new Promise((r) => (land = r));
    closing.cloud.now();
    await settle();
    const d = open('FL1:w22');
    beforePut = async () => {
      land();
      await settle();
    };
    // The old page is gone, so it never hears the answer.
    vi.spyOn(closing.cloud as unknown as { sent: () => void }, 'sent').mockImplementation(() => {});
    d.cloud.now();
    await settle();
    await settle();
    expect((await there()).code).toBe('FL1:w21');
    expect(d.paused).not.toHaveBeenCalled();
    expect(d.cloud.error).toBe('');
    // It doesn't hammer the service: the next try comes after the usual wait.
    expect(asked.slice(2)).toEqual(['GET', 'PUT', 'GET']);
    await later();
    expect((await there()).code).toBe('FL1:w22');
    expect(d.paused).not.toHaveBeenCalled();
  });

  it('a copy whose answer was lost is known, and so is one from before 1.2.4.0', async () => {
    await otherSends('FL1:w20');
    const d = device('FL1:w21', 'FL1:w20');
    afterPut = lostAnswer;
    d.cloud.now();
    await settle();
    expect(d.cloud.error).toBe('failed');
    d.mine = 'FL1:w22';
    await later(WAIT_MS * 2);
    expect((await there()).code).toBe('FL1:w22');
    items.set(
      KEY,
      JSON.stringify({ code: CODE, on: true, last: 1, fp: '', tryFp: fingerprint('FL1:w22') }),
    );
    const updated = open('FL1:w23');
    updated.cloud.now();
    await settle();
    expect((await there()).code).toBe('FL1:w23');
    expect(d.paused).not.toHaveBeenCalled();
    expect(updated.paused).not.toHaveBeenCalled();
  });

  it('a second tab and a double tap are not another device', async () => {
    await otherSends('FL1:w20');
    const a = device('FL1:w21', 'FL1:w20');
    const b = open('FL1:w22');
    a.cloud.now();
    a.cloud.now();
    b.cloud.now();
    await settle();
    await later();
    await later();
    expect(a.paused).not.toHaveBeenCalled();
    expect(b.paused).not.toHaveBeenCalled();
    expect(a.cloud.error + b.cloud.error).toBe('');
    expect(['FL1:w21', 'FL1:w22']).toContain((await there()).code);
  });
});

it('a copy with no time on it is replaced as before', async () => {
  await otherSends('FL1:w20');
  noTime = true;
  const d = device('FL1:w21', 'FL1:w20');
  d.cloud.now();
  await settle();
  expect((await there()).code).toBe('FL1:w21');
  expect(d.cloud.error).toBe('');
});

it('switched off or offline, nothing is sent', async () => {
  await otherSends('FL1:w20');
  const d = device('FL1:w21', 'FL1:w20');
  d.cloud.setOn(false);
  d.cloud.soon();
  d.cloud.now();
  await later();
  expect(asked).toEqual([]);
  service = () => Promise.reject(new TypeError('offline'));
  d.cloud.setOn(true);
  await settle();
  expect(asked).toEqual(['GET']);
  expect(d.cloud.error).toBe('failed');
});
