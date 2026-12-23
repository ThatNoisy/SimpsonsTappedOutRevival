# Springfield Revival — a tribute to *The Simpsons: Tapped Out*

A playable, mobile-friendly, offline-capable town-building game for the browser, with desktop
and mobile app builds.

It is an **independent implementation**: all code, artwork, icons and sounds are original
(procedural Canvas 2D art + WebAudio bleeps). No assets from EA's game are used or included.
Not affiliated with or endorsed by Electronic Arts, Fox or the owners of *The Simpsons*.

The research that came before the code is in [`research/RESEARCH.md`](research/RESEARCH.md).

**Play right now (web):** open the deployed site — `https://thatnoisy.github.io/SimpsonsTappedOutRevival/`
(after the first push, see [Deploy the web version](#1-deploy-the-web-version-vercel--github-pages)).

| Where | How | Link |
|---|---|---|
| Browser (phone + computer) | Vercel, one click | [Deploy to Vercel](https://vercel.com/new/clone?repository-url=https://github.com/ThatNoisy/SimpsonsTappedOutRevival) |
| Browser (GitHub Pages) | Push to `main`; the workflow publishes the site | [Actions workflow](.github/workflows/deploy-pages.yml) |
| iPhone / iPad home screen | Open the site in Safari → Share → *Add to Home Screen* | [Apple guide](https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios) |
| Android home screen | Open the site in Chrome → menu → *Install app* / *Add to Home screen* | [Google guide](https://support.google.com/chrome/answer/9658361) |
| Android APK | GitHub Actions → *Build Android APK*, or PWABuilder, or Capacitor | [Build an APK](#3-build-an-android-apk) |
| iOS IPA | PWABuilder (signed) or the macOS workflow (unsigned) | [Build an iOS IPA](#4-build-an-ios-ipa) |
| Windows 10/11 | `dist/SpringfieldTappedOutRevival-windows-x64.zip` → run the `.exe` | [Desktop apps](#5-desktop-apps-windows--linux) |
| Linux | `dist/SpringfieldTappedOutRevival-linux-x64.tar.gz` → run the binary | [Desktop apps](#5-desktop-apps-windows--linux) |
| Tip the developer (optional) | GitHub Sponsors, Ko-fi or Buy Me a Coffee — no in-game items | [GitHub](https://github.com/sponsors/ThatNoisy) · [Ko-fi](https://ko-fi.com/ThatNoisy) · [Buy Me a Coffee](https://buymeacoffee.com/ThatNoisy) |

---

## Contents

1. [Deploy the web version (Vercel + GitHub Pages)](#1-deploy-the-web-version-vercel--github-pages)
2. [Install as a phone app (PWA)](#2-install-as-a-phone-app-pwa)
3. [Build an Android APK](#3-build-an-android-apk)
4. [Build an iOS IPA](#4-build-an-ios-ipa)
5. [Desktop apps (Windows + Linux)](#5-desktop-apps-windows--linux)
6. [Run from source](#6-run-from-source)
7. [Support this project (donations, optional)](#7-support-this-project-donations-optional)
8. [How to play](#how-to-play)
8. [Features](#features)
9. [Project layout](#project-layout)
10. [Save data](#save-data)
11. [Balance notes](#balance-notes)
12. [Known limitations](#known-limitations)

---

## 1. Deploy the web version (Vercel + GitHub Pages)

The game is a **plain static site**: no build step, no dependencies, no server code.
Any host that serves files works (Vercel, GitHub Pages, Netlify, Cloudflare Pages, a USB stick
with a tiny web server…).

### Vercel

*One click:* press **Deploy** in the table above, or open
[vercel.com/new/clone?repository-url=https://github.com/ThatNoisy/SimpsonsTappedOutRevival](https://vercel.com/new/clone?repository-url=https://github.com/ThatNoisy/SimpsonsTappedOutRevival).
Vercel copies the repository into your account, asks for a project name, and deploys it.

*From the dashboard:*

1. Sign in at [vercel.com](https://vercel.com) → **Add New… → Project** → import `SimpsonsTappedOutRevival`.
2. Framework preset: **Other**. Build command: **empty**. Output directory: **empty** (the repository root is the site).
3. Press **Deploy**. Your game is at `https://<project>.vercel.app/`.
4. Every push to `main` deploys again automatically.

*From a terminal:* `npx vercel --prod` in the project folder
([Vercel CLI docs](https://vercel.com/docs/cli)).

`vercel.json` in the repository sets the correct file type for `manifest.webmanifest` and stops
browsers and the CDN from caching `sw.js` and `index.html`, so players get new versions at once.
Docs: [Vercel project configuration](https://vercel.com/docs/project-configuration),
[static sites on Vercel](https://vercel.com/docs/frameworks).

### GitHub Pages

*Automatic (GitHub Actions) — already set up in this repository:*

1. Push the project to the `main` branch of `ThatNoisy/SimpsonsTappedOutRevival`.
2. The workflow [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) runs on every push:
   `actions/checkout@v4` → `actions/configure-pages@v5` → `actions/upload-pages-artifact@v3` (path `.`)
   → `actions/deploy-pages@v4`.
3. Repository → **Settings → Pages → Build and deployment → Source**: choose **GitHub Actions**
   if the workflow run says Pages is not enabled.
4. Open `https://thatnoisy.github.io/SimpsonsTappedOutRevival/`. All paths are relative, so the
   sub-folder URL works. Want a custom domain? **Settings → Pages → Custom domain**.

Docs: [Configuring a publishing source for GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site),
[actions/deploy-pages](https://github.com/actions/deploy-pages).

*From a branch (no Actions):* **Settings → Pages → Source: Deploy from a branch** →
branch `main`, folder `/ (root)` → **Save**. The empty `.nojekyll` file stops Jekyll from
processing the files.

### Other free static hosts

- **Netlify:** [app.netlify.com](https://app.netlify.com/) → *Add new site → Import an existing project* → build command empty, publish directory `.`.
- **Cloudflare Pages:** [dash.cloudflare.com](https://dash.cloudflare.com/) → *Workers & Pages → Create → Pages → Connect to Git* → build command empty, output directory `/`.
- **Local:** any static file server, for example `python3 -m http.server 3000`
  ([download Python](https://www.python.org/downloads/)). Opening `index.html` with `file://` does **not**
  work, because the game uses ES modules.

**After the first deploy:** use HTTPS (all hosts above do) so the service worker and
"Add to Home Screen" work. When you change files in `src/`, change `CACHE` in `sw.js`
(for example `springfield-revival-v4` → `springfield-revival-v5`).

---

## 2. Install as a phone app (PWA)

The game is a full PWA: manifest + icons + service worker with an offline cache. After the first
load it starts without a network connection.

- **iPhone / iPad (Safari):** open the site → **Share** → **Add to Home Screen** → **Add**.
  It then starts full-screen from the home screen.
  [Apple guide](https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/ios)
- **Android (Chrome):** open the site → three-dot menu → **Install app** or **Add to Home screen**.
  [Google guide](https://support.google.com/chrome/answer/9658361)
- **Computer (Chrome / Edge):** the install icon in the address bar → **Install**.

Files used: [`manifest.webmanifest`](manifest.webmanifest), [`sw.js`](sw.js), [`icons/`](icons).

---

## 3. Build an Android APK

Three ways. All of them pack the same web files into a WebView app.

### A. GitHub Actions — nothing to install (recommended)

The workflow [`.github/workflows/build-android.yml`](.github/workflows/build-android.yml) builds an
APK for you on GitHub's servers:

1. Push the project (or open a pull request) and go to the repository's **Actions** tab.
2. Choose **Build Android APK** → **Run workflow**. It also runs on every push to `main`.
3. The job sets up Node 24 and Java 21 (Temurin), installs Capacitor from
   [`mobile/package.json`](mobile/package.json), runs `npm run add:android` (copies the game and runs
   `npx cap add android`) and `npx cap sync android`, then `./gradlew assembleDebug`. The runner
   already has the Android SDK.
4. When the job is green, download **Artifacts → `SpringfieldRevival-android-debug`** (`app-debug.apk`).
5. Copy the APK to the phone and open it (allow "Install unknown apps" for the file manager).
   It is a debug build: fine for your own phone, not for the Play Store.

For a signed **release** APK (Play Store): create a keystore with `keytool` and add it as base64
secrets, then run `./gradlew assembleRelease bundleRelease`. Docs:
[Capacitor Android](https://capacitorjs.com/docs/android),
[Android Studio: build and sign](https://developer.android.com/studio/publish/app-signing).

### B. PWABuilder — a signed APK from your hosted URL

1. Deploy the web version first (Vercel or GitHub Pages — see above).
2. Open [pwabuilder.com](https://www.pwabuilder.com/), paste your URL, press **Start**.
3. Press **Package for stores → Android**. Choose **Signed APK** (PWABuilder creates the key) or
   **Unsigned APK**, then **Download**.
4. Install the APK on the phone, or upload it to the Google Play Console.

Docs: [docs.pwabuilder.com](https://docs.pwabuilder.com/), [PWABuilder on GitHub](https://github.com/pwa-builder/PWABuilder).

### C. Capacitor on your own computer

Needs [Node.js](https://nodejs.org/) (Node 24 or newer — Capacitor 9 asks for it), [Java 21](https://adoptium.net/) and
[Android Studio](https://developer.android.com/studio) (with the Android SDK).

```bash
cd mobile
npm install
npm run add:android      # copies the game to mobile/www and creates mobile/android
npx cap sync android
cd android
./gradlew assembleDebug  # Windows: gradlew.bat assembleDebug
# APK: mobile/android/app/build/outputs/apk/debug/app-debug.apk
```

`npm run open:android` opens the project in Android Studio, where you can also build a signed APK.
Change the app id in [`mobile/capacitor.config.json`](mobile/capacitor.config.json) before you
publish it anywhere. Docs: [Capacitor docs](https://capacitorjs.com/docs),
[Capacitor Android](https://capacitorjs.com/docs/android).

---

## 4. Build an iOS IPA

Apple needs an iOS project signed with an Apple Developer account. Three ways:

### A. PWABuilder — the easiest path to a signed IPA

1. Deploy the web version and open [pwabuilder.com](https://www.pwabuilder.com/).
2. Paste your URL → **Package for stores → iOS** → **Generate Package**.
3. PWABuilder creates an Xcode project and a certificate request. Follow its steps with your
   [Apple Developer Program](https://developer.apple.com/programs/) account (99 USD per year),
   then build the IPA on a Mac with [Xcode](https://developer.apple.com/xcode/) or let PWABuilder's
   instructions run the build for you in the cloud.
4. Install the IPA on a registered device (TestFlight, ad hoc, or the App Store).

Docs: [docs.pwabuilder.com](https://docs.pwabuilder.com/),
[Apple Developer Program](https://developer.apple.com/programs/).

### B. GitHub Actions — unsigned build on a macOS runner

The workflow [`.github/workflows/build-ios.yml`](.github/workflows/build-ios.yml) runs on
`macos-latest` with Xcode: it sets up Node 24, installs Capacitor, runs `npm run add:ios`
(copies the game and runs `npx cap add ios`) and `npx cap sync ios`, builds with
`CODE_SIGNING_ALLOWED=NO`, packs `SpringfieldRevival-unsigned.ipa` and uploads it as an artifact.

- It has no signing certificate, so the `.ipa` will **not** install on a phone as it is.
- Sign it later with your Apple account in Xcode (or with a cloud Mac service such as
  [Codemagic](https://codemagic.io/)) and install it via TestFlight or an ad hoc profile.

### C. Capacitor on a Mac

```bash
cd mobile
npm install
npm run add:ios          # copies the game to mobile/www and creates mobile/ios
npx cap sync ios
npm run open:ios         # opens Xcode
```

In Xcode: select the *App* target → **Signing & Capabilities** → choose your team → connect a
device or choose a simulator → **Run**. The app id is in
[`mobile/capacitor.config.json`](mobile/capacitor.config.json). Docs:
[Capacitor iOS](https://capacitorjs.com/docs/ios),
[GitHub macOS runners](https://docs.github.com/en/actions/using-github-hosted-runners/about-github-hosted-runners).

---

## 5. Desktop apps (Windows + Linux)

Ready-made builds are in `dist/` (not in git — about 100 MB each; the workflows rebuild them):

- `dist/SpringfieldTappedOutRevival-windows-x64.zip` — Windows 10/11, 64-bit.
  Unzip it, then start `SpringfieldTappedOutRevival.exe`.
- `dist/SpringfieldTappedOutRevival-linux-x64.tar.gz` — Linux, 64-bit.
  Unpack it, then start `./springfieldtappedoutrevival` inside the folder.

Both are the same game in an [Electron](https://www.electronjs.org/) window (Chromium). The app
starts a small file server on `127.0.0.1` only and shows the game from there, so saves (IndexedDB)
and all input work as in a browser. Saves are kept on that computer, in the app's user-data folder
(`%APPDATA%\springfield-tapped-out-revival` on Windows,
`~/.config/springfield-tapped-out-revival` on Linux). Use Menu → Save → Export/Import to move a
save between the browser and the desktop app.

The app needs the usual desktop libraries: on Linux, `libgtk-3-0`, `libnss3`, `libasound2` and
`libgbm1` (most desktop systems already have them). If you start the Linux app as root, add
`--no-sandbox`.

**Build the desktop apps yourself**

```bash
cd desktop
npm install
npm run build      # writes dist/*.zip and dist/*.tar.gz
npm start          # runs the app from source (needs a display)
```

Or run the workflow [`.github/workflows/build-desktop.yml`](.github/workflows/build-desktop.yml)
from the **Actions** tab and download the Windows and Linux artifacts.

`desktop/main.js` makes the window, `desktop/server.js` serves the game files, `desktop/build.js`
copies the game files into the app and runs [Electron Packager](https://github.com/electron/packager).
Set `SPRINGFIELD_SMOKE=<png path>` to make a build save a screenshot, print the game state and quit
(used to check a build without a person at the screen).

---

## 6. Run from source

```bash
cd <project folder>
python3 -m http.server 3000
# open http://localhost:3000
```

No install, no build step. Desktop: see section 5. Mobile: see sections 3 and 4.

---

## 7. Support this project (donations, optional)

The game is free, with no ads and no paid items. If you want to say thank you, you can send a
tip. A tip never unlocks anything in the game.

| Platform | Page | Setup (once, by the repository owner) |
|---|---|---|
| GitHub Sponsors | [github.com/sponsors/ThatNoisy](https://github.com/sponsors/ThatNoisy) | Open [github.com/sponsors](https://github.com/sponsors) and select **Join GitHub Sponsors** / **Set up GitHub Sponsors**. Add your bank account and tax details. Tips from personal accounts have 0% GitHub fee ([About GitHub Sponsors](https://docs.github.com/en/sponsors/getting-started-with-github-sponsors/about-github-sponsors)). |
| Buy Me a Coffee | [buymeacoffee.com/ThatNoisy](https://buymeacoffee.com/ThatNoisy) | Create a free page at [buymeacoffee.com](https://www.buymeacoffee.com/) with the page name `ThatNoisy`, then connect Stripe or PayPal in the page settings. |
| Ko-fi | [ko-fi.com/ThatNoisy](https://ko-fi.com/ThatNoisy) | Create a free page at [ko-fi.com](https://ko-fi.com/) with the page name `ThatNoisy`, then connect PayPal or Stripe in the page settings. |

Use the page name `ThatNoisy` on each platform so the links above work. A tip is between the
donor and the platform; the game has no payment code and no server.

The **Sponsor** button on the repository is set by [`.github/FUNDING.yml`](.github/FUNDING.yml)
on the `main` branch. If the button does not show, open the repository **Settings → General →
Features → Sponsorships → Set up sponsor button**. To use a different page name, change it on
the matching line of `FUNDING.yml` and in the links here. To hide a platform, delete its line.
Official guide: [Displaying a sponsor button in your repository](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/displaying-a-sponsor-button-in-your-repository).

---

## How to play

| Action | Touch / mouse | Keyboard |
|---|---|---|
| Scroll the town | drag on empty ground | arrow keys / WASD |
| Zoom | pinch, mouse wheel, or the − / + buttons | `+` / `-` |
| Open Build (shop) | **Build** hammer button (bottom right) | `B` |
| Place an item | pick a card, tap the grass (drag to paint roads) | `R` rotates, `Esc` cancels |
| Move a building | **Edit** (move arrows) or the building panel → Move | — |
| Give a character a job | tap the character, pick a job | — |
| Collect | tap the character or the building when the icon appears | — |
| Characters | Homer + Bart button (bottom right) or the Bart face on the left rail | — |
| Tasks (quests) | clipboard button (top right) or the blue book (bottom left) | `T` |
| Daily challenges | gift button (top right) | — |
| Inventory, awards, decorations | left rail: building, handshake, tree | `I` opens inventory |
| Menu (saves, daily, awards, settings, help) | **☰** (top right) | — |

First steps: Build → Simpson House → place it → wait 6 s → tap Homer → *Clean Up the Backyard* →
tap Homer again to collect. The quest "Square One" then unlocks Lisa.

## Features

**Look** — bright cartoon style with the classic Tapped Out screen layout: dark rounded HUD panels
(top-left profile with the Homer avatar, level, five Conform-o-meter stars, cash, donuts and the
pink *Get More* button; top-right gift, tasks and menu buttons; a left rail of icon shortcuts;
bottom-left blue XP book panel; bottom-right Characters, Edit and Build buttons). One continuous
landscape fills the screen: distant snow-capped mountains, green hills (one carries the white
SPRINGFIELD sign), a dense forest ring, a bright lawn with soft mowing stripes, clover and grass
tufts, grey roads with white centre dashes and pale sidewalks, soft cast shadows, thick ink
outlines, shaded roofs with shingles, storefront glass with shine, striped awnings and signs, and
big-headed townsfolk with overbite muzzles, big eyes and their own hair, hats, glasses and clothes.

**Town** — isometric 64×32 tile map, 22×22 starting grid with 4 land expansions (up to 30×30),
growable land, roads and pavement with automatic lane lines, 40+ buildings in 5 categories,
16 decorations/trees/landscaping items, grid-based placement with collision check, rotation,
move, store/recall, sell, edit mode, money-bubble indicators, unlock rules (level, building, quest).

**Characters** — 16 characters with original sprites (Homer, Marge, Bart, Lisa, Ned, Apu, Cletus,
Milhouse, Willie, Moe, Burns, Skinner, Lovejoy, Wiggum, Frink, Grampa), idle and working
animation, walking along paths. Each has its own job list with duration, cash, XP and building
requirements. Timers are saved as absolute timestamps, so they finish while the game is closed.
"Finish now" costs donuts.

**Progression** — XP and levels (1–17 use the published XP table, 18+ extrapolated), level-up
rewards and dialogue, 18 quests driven by real gameplay statistics (buildings built, tasks done,
roads laid, income collected, quests finished…), unlocks of characters, buildings and quests.

**Economy** — cash, donuts (earned from levels, quests, achievements and daily challenges —
no real-money purchases; the tip links in section 7 are optional and give no in-game items), building income with collection timers, Conform-o-meter (7 categories, star
ratings, income bonus), sale values.

**Modern extras** — 19 achievements, 3 daily challenges per day that reward cash or donuts,
3 save slots, save-file export/import (JSON), settings (sound, placement grid, autosave),
inventory search and filters, a Characters panel that lists everyone in town with their current
job and opens their job list, offline progress.

**Platform** — responsive layout for phones, tablets and desktop; pointer, touch (pinch)
and keyboard input; IndexedDB saves with a localStorage fallback; autosave every 5 seconds
and when the tab is hidden; resume after refresh; PWA manifest + service worker with an
offline app cache; loading overlay and error messages; graceful handling of bad save data.

## Project layout

```
index.html            page shell, HUD, icon sprite, panels
styles.css            all UI styles (cartoon candy skin at the end)
manifest.webmanifest  PWA manifest
sw.js                 service worker (network-first, offline cache)
icons/                generated app icons
vercel.json           Vercel headers (manifest file type, no cache for sw.js and index.html)
.nojekyll             empty file; stops Jekyll processing on GitHub Pages
.github/FUNDING.yml    donation links behind the GitHub "Sponsor" button (Sponsors, Ko-fi, Buy Me a Coffee)
.github/workflows/
  deploy-pages.yml    publishes the web version to GitHub Pages on push
  build-android.yml   builds a debug APK with Capacitor and keeps it as an artifact
  build-ios.yml       builds an unsigned IPA on a macOS runner (manual start)
  build-desktop.yml   builds the Windows and Linux desktop archives (manual start or push)
desktop/              Electron wrapper + build script for the Windows and Linux apps
  main.js             app window, menu bar, smoke test
  server.js           static file server on 127.0.0.1
  build.js            packages the game for win32-x64 and linux-x64 into dist/
mobile/               Capacitor wrapper for the Android and iOS apps
  package.json        Capacitor dependencies and scripts
  capacitor.config.json  app id, app name, web folder
  prepare-www.js      copies the web game into mobile/www
research/RESEARCH.md  research report (sources, mechanics, archive inventory, architecture)
.gitignore            keeps node_modules, builds, dist/ and generated mobile projects out of git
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
    renderer.js       sky and clouds, floating island, terrain cache, depth-sorted scene,
                      shadows, bubbles, floaters, construction, ghost
    art/
      helpers.js      isometric drawing helpers (boxes, gable roofs, windows, text, towers)
      buildingsA.js   houses, shacks, shops, taverns, civic buildings, towers
      buildingsB.js   school, power plant, reactor, farm, donut shop, theatre, lab, lair, …
      decor.js        roads, pavement, trees, bushes, flowers, fence, lamp, fountain, statues
      characterArt.js character figures with hair, hats, glasses, clothes
      index.js        art dispatcher + shop/panel thumbnails
  input/controls.js   pointer/pinch/wheel/keyboard, placement, edit mode, hit testing
  ui/
    ui.js             HUD, toasts, dialogs, shop, inventory, quests, character, building panels
    menus.js          save slots, daily, awards, settings, help tabs
```

Game state is a plain JSON object (`state` in `src/core/game.js`); rendering and UI read it
and call methods on the `Game` object. No UI code is inside the data or rules files.

## Character sprite files (optional)

The game draws every character in code. You can use PNG frames in place of the drawing:
put them in `assets/game/<id>/` and name them

- `assets/game/<id>/<id>_idle_0.png`, `_1.png`, ... (up to 6 frames)
- `assets/game/<id>/<id>_walk_0.png`, `_1.png`, ... (up to 12 frames)
- `assets/game/<id>/<id>_work_<task>_0.png`, ... (optional working loop for one task, 12 frames)
- `assets/game/<id>/<id>_work_0.png`, ... (optional working loop for any task)
- `assets/game/<id>/<id>_done_0.png`, ... (optional pose played once when a task is finished)

`<id>` is the character id (`homer`, `lisa`, `bart`, `marge`, ...). Frames face right, have a
transparent background, and the feet stand on the bottom edge, centred. A character with
no files keeps the drawn figure. Full list and file format: [`assets/game/README.md`](assets/game/README.md).

To drop files without sorting or renaming them first, use the folder `assets/inbox/` and tell
the assistant: the files are then sorted into `assets/game/` (see [`assets/inbox/README.md`](assets/inbox/README.md)).

## Save data

* Database `tsto-revival` (IndexedDB, store `saves`). Keys: `slot:slot1`, `slot:slot2`,
  `slot:slot3`, `active`. Fallback: `localStorage` under the same keys.
* The active slot autosaves every 5 seconds when something changed, before the tab closes,
  and when it is hidden. Timers are timestamps, so nothing is lost while away.
* Menu → Save: load/save/delete slots, start a new town, export a JSON file, import one.
* `normalizeState()` repairs older or partial saves on load.
* The browser, the desktop app and the phone apps each keep their own saves. Use
  Menu → Save → Export/Import to move a town between them.

## Balance notes

Values follow the original where they were verified (costs, income, XP from wikisimpsons
and launch-content lists). Deliberate changes for a browser game, all listed in the research
report: compact footprints (2–4 tiles), build times capped at 300 seconds, lower costs for
late-game buildings, start with $400 and 10 donuts, newly written character dialogue.

## Known limitations

* The art is original procedural canvas drawing. It follows the look of the original game
  (bright cartoon colours, thick outlines, big-eyed yellow townsfolk, glossy blue HUD) but it is
  not copied frame for frame, and some buildings use shared generic shapes.
* The browser version was tested in headless Chromium. Real iPhone and Android hardware were not
  available — pinch zoom and iOS home-screen install are implemented but not verified on a phone.
* The APK, IPA and desktop workflows were not run on GitHub from this machine; the desktop
  build was produced and the Linux app was started locally. Phone builds need the steps above.
* No cloud save; saves live on one device (use export/import to move them).
* Single-player, local only. No EA servers, no social features, no real-money purchases. Tips for the developer (section 7) are optional and give no in-game items.
* The Conform-o-meter and daily challenges are simplified compared with the original.
