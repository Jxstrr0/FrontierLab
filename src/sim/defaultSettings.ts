// The settings a new game starts with. Its own file: the start screen reads them
// before a game exists, and newGame.ts would bring the whole simulation along.
import type { Settings } from './state';

export const DEFAULT_SETTINGS: Settings = {
  currency: '$',
  units: 'km',
  weeklyResults: 'weekly',
  defaultSpeed: 1,
  autoPauseIncidents: true,
  autoPauseApplications: false,
  sound: false,
  reducedMotion: false,
  textScale: 1,
  layers: {},
  hqTabOrder: [],
  guides: true,
  annualReport: true,
};
