# Deployment — GitHub Pages

Changes reach `main` through pull requests that Claude opens and merges itself once the checks pass and there is no conflict (CLAUDE.md, "Branches and pull requests"); every merge to `main` deploys.

The game is a static Vite build served from `https://frontierlab.longlight.games/` (the Pages custom domain; the old `https://jxstrr0.github.io/FrontierLab/` address forwards there). Since the November 2026 move the game has its own origin, so its own storage and caches; saves made at the old address stay there.

## One-time setup (owner, on phone or desktop)
1. Create a repository named `FrontierLab` on GitHub (account `Jxstrr0`).
   - The site is public even if the repo is private.
   - GitHub Pro allows Pages from private repos.
2. Add these docs to the repo:
   - `README.md` and `CLAUDE.md` at the root
   - everything else in `docs/`
3. Go to **Settings → Pages → Build and deployment → Source: GitHub Actions.**
4. Start a Claude Code session on the repo with the first-session prompt in ROADMAP.md. It creates the workflow below as part of Stage 0.

## Vite config
Use a relative base so the build works at the domain's root and under any sub-path:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
export default defineConfig({ base: './', plugins: [preact()] });
```

No URL routes are used (in-app screen stack), so there are no 404s on refresh.

## Workflow: `.github/workflows/deploy.yml`
Bump action majors and the Node version to the current releases when you create it.
The sketch below is the starting point; the live file (`.github/workflows/deploy.yml`) has moved on. Since 2026-11-20 it gives `pages: write` and `id-token: write` to the `deploy` job only, so the `build` job, which runs npm packages, can't publish.

```yaml
name: Deploy to GitHub Pages
on:
  push:
    branches: [main]
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency:
  group: pages
  cancel-in-progress: true
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test -- --run
      - run: npm run build
      - uses: actions/configure-pages@v5
      - uses: actions/upload-pages-artifact@v3
        with:
          path: dist
  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

## Checks after each deploy
- The Actions tab shows green.
- The live URL loads on iPhone Safari with no console errors.
- A hard refresh still works.

## PWA (built in Stage 10)
- `public/manifest.webmanifest` with `start_url: "./"` and `scope: "./"`, so it works at any address. Icons at 192, 512 and maskable are drawn by `scripts/icons.ts`.
- A service worker (`src/app/pwa/sw.js`) is written to `dist/sw.js` at build time by `src/app/pwa/swPlugin.ts`. It precaches every file of that build under a build-versioned cache name. A new deploy downloads in the background (also checked whenever the app comes back to the foreground). If the player is on the title screen with no game loaded, the page switches to it and reloads straight away; mid-game, it waits until they quit to the title, or the next launch.
- The title screen's **Check for updates** button asks for a new deploy on demand. If one is found it downloads and the page reloads into it; otherwise a toast says you have the latest version (or that the site couldn't be reached).
- `public/passport-stamp.html` is the Longlight Passport's bridge page, served at `https://frontierlab.longlight.games/passport-stamp.html`. It is the studio kit's file with only its `llp-stamp-key` set to `frontierlab.passport`; its policy allows its script by fingerprint, so never edit anything else in it (a test checks). The service worker precaches it like any built file and, unlike other page loads, answers it with its own file instead of `index.html`, because the Passport opens it in a frame.
- Add `?nosw` to the URL to run without the service worker (and unregister an old one) when testing.
- Still to test on a real iPhone: Share → Add to Home Screen, then launch offline.

## Later
- **Hub:** add a Frontier Lab card in the Longlight hub repo (`Jxstrr0/Kelbo.Website`, live at https://longlight.games/) in a separate session.

## Version numbers

- The game version is `gameVersion` in `package.json`: four numbers, Major.Minor.Patch.Build (for example `0.1.62.0`), the scheme every Longlight game uses. Bump it with each release, by hand (`npm version` only handles the three-number `version` field, which stays semver for npm and is never shown to players).
- `vite.config.ts` reads it into `__APP_VERSION__` (title screen, the "latest version" toast, `meta.createdWith` in new saves) and stops the build if it isn't four numbers. Nothing parses it; the service worker's cache name comes from a hash of the built files.
