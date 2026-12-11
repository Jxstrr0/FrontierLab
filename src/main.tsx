// Boot: load bundled fonts and global styles, then mount <App/> and register the
// offline service worker (production builds only). The `?debug` hook has its
// own entry point, src/debugEntry.ts. index.html paints a loading screen
// (#boot) on the first frame; it fades out here once the title screen is on
// screen, or shows an error and a Reload button if boot throws. After that the
// crash screen (src/app/crash.ts) is the net for an error the game can't get past.
// Anonymous play counts (src/app/analytics.ts) start here: the page view, then
// game_ready once the title screen is up.
import './app/styles/global';
import { render } from 'preact';
import { App } from './app/App';
import { registerServiceWorker } from './app/pwa/register';
import { failBoot, hideBoot } from './app/boot';
import { installCrashScreen } from './app/crash';
import { startAnalytics, track } from './app/analytics';
// Cloud backup listens for saves from the start (it does nothing until switched on).
import './app/saves/cloud';

installCrashScreen(__APP_VERSION__);
startAnalytics();

try {
  const root = document.getElementById('app');
  if (!root) throw new Error('No #app element');
  render(<App />, root);
  hideBoot();
  // The title screen is up, and how long the load took.
  track('game_ready', { load_s: Math.round(performance.now() / 100) / 10 });
} catch (e) {
  console.error(e);
  failBoot();
}
registerServiceWorker();
