# Springfield Revival — a browser tribute to *The Simpsons: Tapped Out*

A playable, mobile-friendly, offline-capable town-building game for the browser.
It is an **independent implementation**: all code, artwork, icons and sounds are original
(procedural Canvas 2D art + WebAudio bleeps). No assets from EA's game are used or included.
Not affiliated with or endorsed by Electronic Arts, Fox or the owners of *The Simpsons*.

The research that came before the code is in [`research/RESEARCH.md`](research/RESEARCH.md).

## Play

No build step, no dependencies, no server-side code.

**Local**

```bash
cd <project folder>
python3 -m http.server 3000
# open http://localhost:3000
```

Any static file server works. Opening `index.html` directly with `file://` does **not** work,
because the game uses ES modules.

**Deploy to free static hosting**

This is a plain static site: no build command, no output folder, no server code. Any host that serves files works.

*GitHub Pages — automatic (GitHub Actions)*
1. Push the project to the `main` branch. The workflow `.github/workflows/deploy-pages.yml` publishes the site on every push.
2. Repository → **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**. (The workflow also tries to switch Pages on by itself. If the first run fails, set this option and run the workflow again from the Actions tab.)
3. The game is at `https://<user>.github.io/<repo>/`. All paths are relative, so a sub-folder URL works.

*GitHub Pages — from a branch (no Actions)*
1. Push the project to `main`.
2. **Settings → Pages → Source**: *Deploy from a branch* → branch `main`, folder `/ (root)` → Save.
3. Open `https://<user>.github.io/<repo>/` after a minute. The `.nojekyll` file stops GitHub from processing the files with Jekyll.

*Vercel*
1. On vercel.com: **Add New → Project** → import the repository.
2. Framework preset: **Other**. Build command: leave empty. Output directory: leave empty (the repository root is the site).
3. Deploy. `vercel.json` sets the manifest file type and stops the browser from caching `sw.js`. From a terminal you can also run `npx vercel --prod` in the project folder.

*Netlify, Cloudflare Pages and other static hosts*
- Netlify: build command empty, publish directory `.` — or drag the project folder to the dashboard.
- Cloudflare Pages: build command empty, output directory `/`.

*After the first deploy*
- Use HTTPS (all these hosts do this) so the service worker and "Add to Home Screen" work.
- After you change files in `src/`, change `CACHE` in `sw.js` (for example to `springfield-revival-v3`). Then installed copies fetch the new files.

## Desktop apps (Windows and Linux)

Ready-made builds are in `dist/` (not in git — they are about 100 MB each):

- `dist/SpringfieldTappedOutRevival-windows-x64.zip` — Windows 10/11, 64-bit.
  Unzip it, then start `SpringfieldTappedOutRevival.exe`.
- `dist/SpringfieldTappedOutRevival-linux-x64.tar.gz` — Linux, 64-bit.
  Unpack it, then start `./springfieldtappedoutrevival` inside the folder.

Both are the same game in an Electron window (Chromium). The app starts a small file server
on `127.0.0.1` only and shows the game from there, so saves (IndexedDB) and all input work
as in a browser. Saves are kept on that computer, in the app's user-data folder
(`%APPDATA%\springfield-tapped-out-revival` on Windows, `~/.config/springfield-tapped-out-revival` on Linux).
Use Menu → Save → Export/Import to move a save between the browser and the desktop app.

The app needs the usual desktop libraries: on Linux, `libgtk-3-0`, `libnss3`, `libasound2`,
`libgbm1` (most desktop systems already have them). If you start the Linux app as root, add `--no-sandbox`.

**Build the desktop apps yourself**

```bash
cd desktop
npm install
npm run build      # writes dist/*.zip and dist/*.tar.gz
npm start          # runs the app from source (needs a display)
```

`desktop/main.js` makes the window, `desktop/server.js` serves the game files,
`desktop/build.js` copies the game files into the app and runs Electron Packager.
Set `SPRINGFIELD_SMOKE=<png path>` to make a build save a screenshot, print the game
state and quit (used to check a build without a person at the screen).

## How to play

| Action | Touch / mouse | Keyboard |
|---|---|---|
| Scroll the town | drag on empty ground | arrow keys / WASD |
| Zoom | pinch, mouse wheel, or the − / + buttons | `+` / `-` |
| Open Build | **Build** button | `B` |
| Place an item | pick a card, tap the grass (drag to paint roads) | `R` rotates, `Esc` cancels |
| Move a building | **✥ Move** (edit mode) or the building panel → Move | — |
| Give a character a job | tap the character, pick a job | — |
| Collect | tap the character or the building when the icon appears | — |
| Menu (saves, daily, awards, settings, help) | **☰** | — |

First steps: Build → Simpson House → place it → wait 6 s → tap Homer → *Clean Up the Backyard* →
tap Homer again to collect. The quest "Square One" then unlocks Lisa.

## Features

**Town** — isometric 64×32 tile map, 22×22 starting grid with 4 land expansions (up to 30×30),
growable land, roads and pavement with automatic lane lines, 40+ buildings in 5 categories,
15 decorations/trees/landscaping items, grid-based placement with collision check, rotation,
move, store/recall, sell, edit mode, money-bubble indicators, unlock rules (level, building, quest).

**Characters** — 16 characters with original sprites, idle animation and walking along paths
(BFS). Each has its own job list with duration, cash, XP and building requirements.
Timers are saved as absolute timestamps, so they finish while the game is closed.
"Finish now" costs donuts.

**Progression** — XP and levels (1–17 use the published XP table, 18+ extrapolated), level-up
rewards and dialogue, 18 quests driven by real gameplay statistics (buildings built, tasks done,
roads laid, income collected, quests finished…), unlocks of characters, buildings and quests.

**Economy** — cash, donuts (earned from levels, quests, achievements and daily challenges —
no real money), building income with collection timers, Conform-o-meter (7 categories, star
ratings, income bonus), sale values.

**Modern extras** — 19 achievements, 3 daily challenges per day that reward cash or donuts,
3 save slots, save-file export/import (JSON), settings (sound, placement grid, autosave),
inventory search and filters, offline progress.

**Platform** — responsive layout for phones, tablets and desktop; pointer, touch (pinch)
and keyboard input; IndexedDB saves with a localStorage fallback; autosave every 5 seconds
and when the tab is hidden; resume after refresh; PWA manifest + service worker with an
offline app cache; loading overlay and error messages; graceful handling of bad save data.

## Project layout

```
index.html            page shell, HUD, panels
styles.css            all UI styles
manifest.webmanifest  PWA manifest
sw.js                 service worker (network-first, offline cache)
icons/                generated app icons
vercel.json           Vercel headers (manifest file type, no browser cache for sw.js)
.nojekyll             empty file; stops Jekyll processing on GitHub Pages
.github/workflows/deploy-pages.yml   publishes the site to GitHub Pages on push
research/RESEARCH.md  research report (sources, mechanics, archive inventory, architecture)
desktop/              Electron wrapper + build script for the Windows and Linux apps
  main.js             app window, menu bar, smoke test
  server.js           static file server on 127.0.0.1
  build.js            packages the game for win32-x64 and linux-x64 into dist/
.gitignore            keeps node_modules, build output and dist/ out of git
src/
  main.js             boot, main loop, save logic, autosave, service worker
  core/
    game.js           rules: placement, economy hooks, tasks, paths, unlocks, update loop
    economy.js        conform points, income bonus, money/time formatting, rush cost
    quests.js         quest activation, step checks (stat deltas), rewards
    progress.js       daily challenges, achievements
    storage.js        IndexedDB / localStorage, slots
    audio.js          small WebAudio synthesizer
  data/
    buildings.js      buildings, decor, roads, categories, land expansions
    characters.js     characters, unlock rules, jobs
    quests.js         quest definitions
    achievements.js   achievement definitions
    levels.js         XP table
  render/
    renderer.js       camera, terrain cache, depth-sorted scene, bubbles, ghost, floaters
    art/              procedural sprite/portrait drawing (buildings, decor, characters)
  input/controls.js   pointer/pinch/wheel/keyboard, placement, edit mode, hit testing
  ui/
    ui.js             HUD, toasts, dialogs, shop, inventory, quests, character, building panels
    menus.js          save slots, daily, awards, settings, help tabs
```

Game state is a plain JSON object (`state` in `src/core/game.js`); rendering and UI read it
and call methods on the `Game` object. No UI code is inside the data or rules files.

## Save data

* Database `tsto-revival` (IndexedDB, store `saves`). Keys: `slot:slot1`, `slot:slot2`,
  `slot:slot3`, `active`. Fallback: `localStorage` under the same keys.
* The active slot autosaves every 5 seconds when something changed, before the tab closes,
  and when it is hidden. Timers are timestamps, so nothing is lost while away.
* Menu → Save: load/save/delete slots, start a new town, export a JSON file, import one.
* `normalizeState()` repairs older or partial saves on load.

## Balance notes

Values follow the original where they were verified (costs, income, XP from wikisimpsons
and launch-content lists). Deliberate changes for a browser game, all listed in the research
report: compact footprints (2–4 tiles), build times capped at 300 seconds, lower costs for
late-game buildings, start with $400 and 10 donuts, newly written character dialogue.

## Known limitations

* Tested in headless Chromium (desktop-class engine, mobile-sized viewport). Real iPhone
  Safari and Android hardware were not available — pinch zoom and iOS home-screen install
  are implemented but not verified on a physical device.
* No cloud save; saves live in the browser on one device (use export/import to move them).
* Single-player, local only. No EA servers, no social features, no real-money purchases.
* The Conform-o-meter and daily challenges are simplified compared with the original.
