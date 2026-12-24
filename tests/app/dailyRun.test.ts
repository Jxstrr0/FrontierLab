// A daily run around the loop (src/app/replay/): it keeps itself apart from the
// career slots, can be picked up again, and is filed once when its time is up.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { stepWeek } from '../../src/app/loop';
import { loadLog, todayKey } from '../../src/app/replay/log';
import { isDaily, resumeDaily, saveCurrent, startDaily } from '../../src/app/replay/replay';
import { modal, peekGame, screen, setGame } from '../../src/app/store';
import { loadDailyRun } from '../../src/sim/save/dailyStore';
import { resetSlotStore } from '../../src/sim/save/slotData';
import { latestSlot } from '../../src/sim/save/storage';

const autosave = vi.hoisted(() => vi.fn());
vi.mock('../../src/app/saves/autosave', () => ({ autosave }));
vi.stubGlobal('__APP_VERSION__', 'test');

const week = () => {
  modal.value = null;
  stepWeek();
};

beforeEach(() => {
  const box = new Map<string, string>();
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (k: string) => box.get(k) ?? null,
      setItem: (k: string, v: string) => void box.set(k, v),
      removeItem: (k: string) => void box.delete(k),
    },
  });
  resetSlotStore();
  autosave.mockClear();
  startDaily(todayKey());
});
afterEach(() => setGame(null));

describe('a daily run', () => {
  it('opens on its goal and leaves every career slot alone', async () => {
    expect(modal.value).toEqual({ type: 'scenario' });
    week();
    expect(await saveCurrent(peekGame()!)).toBeNull();
    expect(autosave).not.toHaveBeenCalled();
    expect(latestSlot()).toBeNull();
    expect(loadLog().run).toEqual({ day: todayKey(), week: 1 });
  });

  it('can be left and picked up again', async () => {
    week();
    week();
    const day = peekGame()!.clock.day;
    await saveCurrent(peekGame()!);
    setGame(null);
    await resumeDaily();
    expect(peekGame()!.clock.day).toBe(day);
    expect(isDaily(peekGame()!)).toBe(true);
    expect(screen.value).toBe('game');
  });

  it('is filed at the deadline, and the kept run goes', async () => {
    const s = peekGame()!;
    s.scenario!.endWeek = s.clock.week + 2;
    week();
    expect(loadLog().days).toEqual({});
    week();
    expect(modal.value).toEqual({ type: 'scenario' });
    expect(loadLog().days[todayKey()]).toMatchObject({ medal: s.scenario!.result!.medal });
    expect(await loadDailyRun()).toBeNull();
    expect(loadLog().run).toBeUndefined();
  });

  it('files a lab that goes under as no medal, on the same card', () => {
    const s = peekGame()!;
    s.company.cash = -5e8;
    for (let i = 0; i < 6 && !s.scenario!.result; i++) week();
    expect(s.flags.gameOver).toBeTruthy();
    expect(modal.value).toEqual({ type: 'scenario' });
    expect(loadLog().days[todayKey()]!.medal).toBe(0);
  });
});
