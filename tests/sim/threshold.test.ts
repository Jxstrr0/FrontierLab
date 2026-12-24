// The race itself (race update R3, SIMULATION §16.18 to §16.19): milestones and
// what they change, world risk, the field's pace, the final run and its three
// questions, rivals crossing first, the standings and the 42 → 43 migration.
import { describe, expect, it } from 'vitest';
import {
  FINAL_STEPS,
  RACE_MILESTONE_FX,
  RIVAL_MODEL,
  THRESHOLD,
  WORLD_RISK,
} from '../../src/config/balance';
import { THRESHOLD_ID } from '../../src/data/frontierProjects';
import { FINAL_ORDER, FINAL_SPECS } from '../../src/data/incidentsFinal';
import * as cmd from '../../src/sim/commands';
import { takeupMult } from '../../src/sim/incident/effects';
import { newGame } from '../../src/sim/newGame';
import { projectBlock, runProjects } from '../../src/sim/projects';
import { FRONTIER_PROJECTS_BY_ID } from '../../src/data/frontierProjects';
import { raceStanding, roadShare } from '../../src/sim/raceStanding';
import { launchRisk, moveWorldRisk, runRaceWorld, worldRisk } from '../../src/sim/raceWorld';
import { pace } from '../../src/sim/rivalModels';
import { tierLift } from '../../src/sim/safety';
import { migrations } from '../../src/sim/save/migrations';
import { exportCode, importCode } from '../../src/sim/save/serialize';
import type { GameState, RivalBank } from '../../src/sim/state';
import { modeBlock, rivalFinalsQuarter, runThreshold } from '../../src/sim/threshold';
import { gameWithFloors } from '../helpers/productsFloor';

const goal = FRONTIER_PROJECTS_BY_ID[THRESHOLD_ID]!;
const rivals = (s: GameState): RivalBank[] =>
  Object.values(s.rivals).filter((r) => r.status === 'active' && r.model);
const events = (s: GameState, type: string) => s.events.log.filter((e) => e.type === type);

/** A lab with everything the final run asks for. */
function ready(): GameState {
  const { s } = gameWithFloors(['products']);
  s.company.cash = 100e9;
  s.company.tier = 'adequate';
  s.projects.done = ['lodestar', 'meridian'];
  s.compute.ownedGpus = THRESHOLD.gpus;
  s.underwriting.models[s.underwriting.activeModelId]!.radar = [12, 12, 12, 12, 12];
  const team = Object.values(s.talent.researchers).slice(0, THRESHOLD.researchers);
  for (const r of team) Object.assign(r, { employer: { type: 'player' }, stars: 5 });
  goal.minArr = 0; // The ARR gate has its own tests (frontier projects).
  return s;
}

describe('milestones', () => {
  it('are passed one a week by whoever leads, and change the world for good', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    const lift = tierLift(s);
    const r = rivals(s)[0]!;
    r.model!.quality = 12.5;
    for (let i = 1; i <= 3; i++) {
      runRaceWorld(s);
      expect(events(s, 'RACE_MILESTONE')).toHaveLength(i);
    }
    runRaceWorld(s);
    expect(events(s, 'RACE_MILESTONE')).toHaveLength(3);
    expect(s.race.milestones!.quickening!.by).toBe(r.id);
    expect(takeupMult(s, 'credit_card')).toBeCloseTo(RACE_MILESTONE_FX.colleagueTakeup);
    expect(tierLift(s)).toBeCloseTo(lift + RACE_MILESTONE_FX.examLift);
  });
});

describe('world risk', () => {
  it('rises with a risky launch at the front, yours most, and not with one far behind', () => {
    const at = (quality: number, hidden: number, mine: boolean) => {
      const s = newGame({ seed: 1, cityId: 'cal' });
      const before = worldRisk(s);
      launchRisk(s, quality, hidden, mine);
      return worldRisk(s) - before;
    };
    expect(at(9, 0.8, true)).toBeGreaterThan(at(9, 0.8, false));
    expect(at(9, 0.05, true)).toBeLessThan(0);
    expect(at(1, 0.8, true)).toBe(0);
  });
  it('raises every safety line while the world is dangerous', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    const lift = tierLift(s);
    moveWorldRisk(s, 1);
    expect(tierLift(s)).toBeCloseTo(lift + WORLD_RISK.highLift);
  });
});

describe('the field', () => {
  it('hurries when it has fallen behind its pace and eases off when ahead', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    s.clock.week = 520;
    expect(pace(s)).toBe(RIVAL_MODEL.paceRange[1]);
    for (const r of rivals(s)) r.model!.quality = 13;
    expect(pace(s)).toBeLessThan(1);
  });
});

describe('the final run', () => {
  it('asks for a model, GPUs, people and a finished Meridian', () => {
    const s = ready();
    expect(projectBlock(s, goal)).toBeUndefined();
    s.underwriting.models[s.underwriting.activeModelId]!.radar = [9, 9, 9, 9, 9];
    expect(projectBlock(s, goal)).toMatch(/model/);
    s.projects.done = [];
    expect(cmd.startProject(s, THRESHOLD_ID).ok).toBe(false);
  });

  it('needs a safe lab to go carefully and a truce to go together', () => {
    const s = ready();
    s.company.tier = 'watch';
    expect(cmd.startProject(s, THRESHOLD_ID, 'careful').ok).toBe(false);
    expect(modeBlock(s, 'shared')).toBeTruthy();
    const r = rivals(s)[0]!;
    r.race!.truceUntil = s.clock.week + 10;
    expect(cmd.startProject(s, THRESHOLD_ID, 'shared').ok).toBe(true);
    expect(s.race.final!.partner).toBe(r.id);
  });

  /** Plays the run to the end, leaning one way. */
  function run(lean: 'bold' | 'steady' | 'careful', mode: 'rush' | 'careful') {
    const s = ready();
    expect(cmd.startProject(s, THRESHOLD_ID, mode).ok).toBe(true);
    let weeks = 0;
    const asked: string[] = [];
    while (!s.race.over && weeks < 300) {
      weeks += 1;
      s.clock.week += 1;
      runProjects(s);
      runThreshold(s);
      for (const i of [...s.incidents.active]) {
        asked.push(i.type);
        expect(String(i.data.text) + i.options.map((o) => o.effect).join()).not.toMatch(/\{\w+\}/);
        expect(cmd.resolveIncident(s, i.id, lean).ok).toBe(true);
      }
    }
    return { s, weeks, asked };
  }

  it('asks its three questions and crosses, sooner and riskier the bolder you are', () => {
    const bold = run('bold', 'rush');
    const calm = run('careful', 'careful');
    for (const r of [bold, calm]) {
      expect(r.asked).toEqual([...FINAL_ORDER]);
      expect(r.s.race.over!.by).toBe('you');
      expect(r.s.race.final).toBeUndefined();
      expect(events(r.s, 'THRESHOLD_YOURS')).toHaveLength(1);
    }
    expect(bold.weeks).toBeLessThan(calm.weeks);
    expect(bold.s.race.over!.risk!).toBeGreaterThan(calm.s.race.over!.risk!);
    expect(bold.s.race.over!.safe).toBe(false);
    expect(calm.s.race.over!.safe).toBe(true);
  });

  it('forgets the run when it is cancelled', () => {
    const s = ready();
    cmd.startProject(s, THRESHOLD_ID, 'rush');
    cmd.cancelProject(s);
    runThreshold(s);
    expect(s.race.final).toBeUndefined();
    expect(s.race.over).toBeUndefined();
  });

  it('has an answer of each lean to every question', () => {
    for (const type of FINAL_ORDER) {
      const ids = FINAL_SPECS[type]!.options.map((o) => o.id);
      expect(ids).toEqual(['bold', 'steady', 'careful']);
      const [, bold] = FINAL_STEPS[type].bold;
      const [, careful] = FINAL_STEPS[type].careful;
      expect(bold).toBeGreaterThan(careful);
    }
  });
});

describe('rivals at the Threshold', () => {
  it('start a run once far enough along, one at a time, and can win', () => {
    const s = newGame({ seed: 2, cityId: 'cal' });
    for (const r of rivals(s)) r.model!.quality = THRESHOLD.rivalQuality + 0.1;
    for (let i = 0; i < 20; i++) rivalFinalsQuarter(s);
    const on = rivals(s).filter((r) => r.race!.final);
    expect(on).toHaveLength(1);
    for (let i = 0; i < 120 && !s.race.over; i++) runThreshold(s);
    expect(s.race.over!.by).toBe(on[0]!.id);
    expect(projectBlock(s, goal)).toBeTruthy();
  });
});

describe('standings', () => {
  it('puts you on the road with your place and gap', () => {
    const s = newGame({ seed: 1, cityId: 'cal' });
    const st = raceStanding(s);
    expect(st.racers[st.place - 1]!.you).toBe(true);
    expect(st.gap).toBeGreaterThanOrEqual(0);
    expect(roadShare(20)).toBeLessThan(1);
    for (const r of st.racers) expect(r.weeksToGo).toBeGreaterThan(0);
  });
});

describe('older saves', () => {
  it('start the race from where the field stands today', () => {
    const s = newGame({ seed: 3, cityId: 'cal' });
    s.clock.week = 900;
    for (const r of rivals(s)) r.model!.quality = 9;
    const raw = JSON.parse(JSON.stringify(s));
    raw.race = {};
    const up = migrations[42]!(raw) as unknown as GameState;
    expect(up.race.from).toEqual({ week: 900, quality: 9 });
    expect(up.race.over).toBeUndefined();
    expect(pace(up)).toBeCloseTo(1);
  });
  it('keep a final run through a save code', () => {
    const s = ready();
    cmd.startProject(s, THRESHOLD_ID, 'rush');
    expect(importCode(exportCode(s)).race).toEqual(s.race);
  });
});
