# The Simpsons: Tapped Out — Browser Revival: Research Report

Date of research: 2026-12-23. All findings below come from the sources listed.
Anything not verified is marked as an assumption or a design decision.

---

## 1. Resource-by-resource summary

| Resource | Access | What it gave us |
|---|---|---|
| Legacy Store — https://legacystore.app/app/497595276 | OK (full listing read) | App metadata: first release **March 1, 2012**, EA / "Electronic Arts", bundle `com.ea.simpsonssocial.inc2`, 51 archived versions (1.0.0 up to 4.65.0+), removed from the App Store. Confirms the app is discontinued and the IPA files live on the Internet Archive (not reused). |
| Internet Archive DLC archive — https://archive.org/details/tsto-dlc-cdn-oct2024 | OK (item page + directory listings + one archive content view) | See section 3. |
| YouTube video — https://www.youtube.com/watch?v=mGZYBBgeAgY | Metadata only (video not watched frame-by-frame) | Title: "The Simpsons™: Tapped Out – iPad 2 – HD Gameplay Trailer". Showed that it is a promotional trailer, not a long gameplay capture. Gameplay facts below are taken from the wikis and guides, not from the video. |
| Wikisimpsons — https://simpsonswiki.com/wiki/The_Simpsons:_Tapped_Out | OK | Core loop (tap characters → tasks → cash + XP; tap buildings → income; build menu; move things; Conform-o-meter; donuts as premium currency; premium items give double income). Level table 1–17 with quotes. |
| Level-up quests — https://simpsonswiki.com/wiki/The_Simpsons:_Tapped_Out_level-up_quests | OK | Quest chain structure: "Square One" (lvl 1) unlocks Simpson House + Lisa; "Springfield Cleaners" (lvl 2); "Property Values" (lvl 5); later chains (Schoolhouse Crock, Passion of the Flanders, …). |
| Launch content — https://simpsonswiki.com/wiki/The_Simpsons:_Tapped_Out_launch_content | OK | Launch building list with cost, build time, task name, unlock level, and which character each building unlocks. |
| Homes list — https://simpsonswiki.com/wiki/The_Simpsons:_Tapped_Out_buildings/Homes | OK | Per-house: cost, build time, sell price, XP reward, dimensions, Income Tax timer and reward. |
| TappedOutReborn — https://github.com/TappedOutReborn | OK | Org with GameServer-Reborn, Patch-Apk, DLC-Downloader, TSTO-Toolbox, GameplayConfig-Downloader (archived Jan 2025). |
| Tapped Out Untapped — https://github.com/akajimmy/tsto-untapped | OK (README read) | Native Windows port of the original engine (see section 4). |
| Private server — https://github.com/bodnjenie14/Tsto—Simpsons-Tapped-Out—Private-Server | Not read directly | Only referenced through the server docs repo; not used. |
| Server docs — https://github.com/bodnjenie14/tsto-docs | OK | Short GitBook: server recreated in C++, multi-town, saving/loading, donut storage, auto-updater. |
| Extra sources (discovered during research) | OK | SuperCheats walkthrough (task/income values, level XP table, level-up quotes), Fandom Tapped Out wiki (XP table, premium income table), GameFAQs guide (level XP table 1–46), tstoaddicts (level 60+ bonus levels), EA news (first content update: Muntz House, Springfield Library, Springfield Observatory, Nelson/Martin/Kearney), Grimm/„die-simpsons-tapped-out.de" (level XP table + quotes 1–17). |

---

## 2. Verified original gameplay mechanics

1. **Premise / start**: Homer causes a meltdown that destroys Springfield. The player rebuilds the town. First building: **Simpson House** ($135, 6 s build, unlocks Lisa, quest "Square One").
2. **Core loop**: tap a character → pick a job (duration, cash reward, XP reward, sometimes requires a building) → wait → tap again to collect. Tap a finished building → collect income. Cash buys buildings, land and decorations. XP raises the level.
3. **Tutorial / first quests**: Square One (lvl 1) → Simpson House + Lisa. Springfield Cleaners (lvl 2). Property Values (lvl 5) unlocks land expansions.
4. **Buildings** (verified launch data, cash items):
   - Simpson House $135, 6 s, Income Tax 45 s → $3 / 1 XP, 6×8, unlocks Lisa.
   - Kwik-E-Mart $220, lvl 2, task "Marking Up Prices", unlocks Apu. Shifts: 4 h $175/45 XP, 8 h $275/70 XP, 12 h $420/100 XP.
   - Brown House $355, 12 s, lvl 3, Income Tax 5 m → $6 / 1 XP, 7×5.
   - Flanders House $540, 1 m 30 s, lvl 4, Income Tax 10 m → $10 / 1 XP, 6×8, unlocks Ned.
   - Purple House $1000, 60 m, lvl 6, Income Tax 3 h → $75 / 7 XP, 6×7.
   - Blue House $1800, 60 m, lvl 7, Income Tax 8 h → $150 / 13 XP, 4×8.
   - Van Houten House $3000, 60 m, lvl 8, Income Tax 60 m → $35 / 4 XP, 6×8, unlocks Milhouse.
   - Pink House $3000, 60 m, lvl 8, Income Tax 6 h → $120 / 12 XP, 5×8.
   - White House $3200, 60 m, lvl 9, Income Tax 12 h → $200 / 20 XP, 4×6.
   - Willie's Shack $4500, 2 h, lvl 10, Income Tax 6 h → $120 / 12 XP, 3×3, unlocks Willie.
   - Orange House $7000, 2 h, lvl 13, Income Tax 16 h → $250 / 25 XP, 4×8.
   - Cletus's Farm $1200, 60 m, lvl 6, task "Plant Crops", unlocks Cletus.
   - Cooling Towers $15 000 / Reactor Core $18 500 / Control Building $15 000, lvl 11, Cooling Towers unlocks Mr. Burns.
   - First Church of Springfield $32 500, lvl 14, "Collection Plate", unlocks Rev. Lovejoy.
   - The Java Server $26 500, lvl 14, 24 h task "Getting Wired".
   - Moe's Tavern $32 000, lvl 15, unlocks Marge and Moe.
   - Springfield Downs $34 500 & The Gilded Truffle $31 000, lvl 16.
   - Police Station $40 500, lvl 17, unlocks Wiggum.
   - Springfield Penitentiary $46 000, lvl 19, "Serving Time", unlocks Snake; Retirement Castle $37 500, lvl 19, unlocks Grampa.
   - Premium (donuts): Aztec Theatre 80 (lvl 9), Lard Lad Donuts 110 (lvl 8), Frink's Lab 150 (lvl 6, unlocks Frink), Duff Brewery 190 (lvl 5), Volcano Lair 200 (lvl 15, unlocks Hank Scorpio).
   - First content update (Sept 2012): Muntz House, Springfield Library, Springfield Observatory (and Nelson, Martin, Kearney).
5. **Sell price** = 25 % of build cost for the listed homes. Premium buildings give about **double** income of the regular ones of the same timer (e.g. 8 h: regular $150/13 XP, premium $200/22 XP; 12 h: $200/20 XP vs $300/30 XP; 10 h premium $260/26 XP).
6. **Character tasks**: every task has a duration and a cash/XP reward. Verified examples: "Play with myPad" 45 s → $3 / 1 XP; "Eat at the Gilded Truffle" 2 h → $110 / 27 XP; "Lounge in a Pool" 6 h → $225 / 55 XP; "Plant Shift" 16 h → $500 / 110 XP; Kwik-E-Mart shifts as above. Jobs may require a building.
7. **Levels**: XP needed per level (verified 1–17 from Wikisimpsons + German fan site; 18+ from GameFAQs guide, noted as differing by source):

   | Lvl | XP | Donuts | Lvl | XP | Donuts |
   |---|---|---|---|---|---|
   | 1 | 40 | 0 | 10 | 5 000 | 1 |
   | 2 | 75 | 1 | 11 | 7 000 | 2 |
   | 3 | 85 | 1 | 12 | 8 500 | 1 |
   | 4 | 120 | 1 | 13 | 9 000 | 2 |
   | 5 | 250 | 1 | 14 | 10 050 | 1 |
   | 6 | 800 | 1 | 15 | 11 000 | 1 |
   | 7 | 1 800 | 1 | 16 | 12 500 | 1 |
   | 8 | 3 200 | 2 | 17 | 13 000 | 2 |
   | 9 | 4 000 | 1 | 18+ | 14 000 → 138 000 (GameFAQs) | 1–2 |

   Level-up shows a character quote and awards 1–2 donuts. At level 60+ the game switches to bonus levels (40 000 XP each to 100, then 500 000 XP each to 939, 1 donut per level).
8. **Donuts**: premium currency. Sources of free donuts: level-ups (1–2), some quests, cleaning debris (low chance), 5-day login bonus mystery box. Uses: premium buildings/characters/decorations, speeding up building and tasks.
9. **Conform-o-meter**: 5 stars; built from placed buildings and decorations (categories such as Indolence, Consumerism, Vanity, Tree-Hugging, Obedience …). Higher rating gives a small bonus to cash and XP from tasks and buildings. It can go down if items are stored.
10. **Camera / placement**: one-finger drag scrolls, pinch zooms, free placement on grass with a grid and collision checks, buildings rotate between two directions (evidence: PCMag review "they can only face one of two directions"; Untapped notes about picking up buildings and zoom limits).
11. **Move / store**: buildings can be moved freely and stored; storing can lower the Conform-o-meter.
12. **Inventory-like behaviour**: store items and place them again later.
13. **Friends / social**: visiting friends, pranks — server-side, out of scope for a local revival.
14. **Offline**: the original required a server connection. The revival does not.

### Balance adjustments made for the browser prototype (deliberate, documented)
- Tile size in the original is much smaller relative to buildings (a house is 6×8 tiles). In this revival every building footprint is reduced to 2–4 tiles so the town reads well on a phone. Income timers and rewards stay at original values wherever they were verified.
- Build times above 5 minutes are capped at 5 minutes (300 s) so a browser session stays playable. Data keeps the original value in a comment.
- Costs of late buildings are reduced (e.g. Moe's Tavern $10 500 instead of $32 000) because the prototype has fewer income sources. Early-game values are unchanged.
- Level 9 XP is 4 000 (Wikisimpsons) — GameFAQs lists 5 000. Level 18+ values are extrapolated.
- All dialogue lines are newly written; level-up lines are short paraphrases.

---

## 3. Internet Archive findings (`tsto-dlc-cdn-oct2024`)

Verified by reading the item page, the directory listing of `cdn/`, the file listing and the content view of one archive:

- The item exists and is downloadable. Description: "An archive to preserve CDN-provided assets for The Simpsons: Tapped Out before the game is shut down in January 2025." Preserved up to version `4_69_UntroubledVases_Patch2_O0XTYOZLM6ZN`. Uploaded 2024-10-04.
- Top level: `cdn/`, `ImRGB.FileType.dll` (8.5 KB, paint.net plugin to open the game's `.rgb` textures), torrent (237.8 KB), `_files.xml` (142.1 KB), `_meta.sqlite` (1.7 MB), `_meta.xml`, `_reviews.xml`.
- `cdn/` holds the DLC update packs as **`.7z` archives**, one per game version/event, sizes from ~18 KB to several hundred MB. Verified names include `1_0_4.7z`, `1_1_35.7z`, `3_0_0.7z`, `3_0_0_Thanksgiving.7z`, `3_0_0r5_TieInMattSelman.7z`, `3_0_30.7z`, `4_0_0r1_Christmas.7z`, `4_11_BlackFriday2014_Patch3_PostLaunch_UNGDULYQPFIQ.7z`, `4_13_Superheroes_Patch2_PostLaunch_ADFG1YLVCLBU.7z` (347.7 MB), `4_14_Terwilligers_…`, `4_15_CaptainMurdoch_DareDevilBart_…`, `4_16_Oktoberfest_…`, `4_21_SpringfieldGames_…` (24.8 MB), `4_25_AroundTheWorld_Patch1/2/4/6/7_…`, `4_27_TimeTravellingToaster_Takedown_…`. The listing was truncated, so more packs exist than listed here.
- Content view of `4_0_0r1_Christmas.7z` showed an inner folder `4_0_0r1_Christmas/` with `AudioChannel6…-caf-r157326-B8353263.zip` — i.e. audio is shipped as separate channel archives.
- From the community tooling that consumes this archive (TappedOutReborn DLC-Downloader, al1sant0s/tstodlc) the DLC layout is per DLC: **text pools** (localization, per language en/fr/it/de/es/ko/zh/cn/pt/ru/tc/da/sv/no/nl/tr/th), **building and decoration data**, **menu icons**, and asset tiers **25 / 50 / 100 / retina / iphone / ipad / ipad3** plus audio in **mp3 / caf / wav**. Texture data is in `.rgb` raw bitmaps (RGB32, width/height not embedded for the big ones). `TappedOutReborn/GameplayConfig-Downloader` fetches a `GameplayConfig` JSON (quest/character configuration) from the game servers.
- **Not verified**: the exact text format of the building/quest XML or JSON inside the packs (not downloaded or unpacked here), and the exact count of packs.

**Use in this project**: the archive was used as documentation only. No EA code, textures, audio or text is included. All artwork is drawn procedurally in code; all audio is synthesized with WebAudio.

---

## 4. Technical analysis of Tapped Out Reborn

- Organisation with 5 repositories (GameServer-Reborn, Patch-Apk, DLC-Downloader, GameplayConfig-Downloader, TSTO-Toolbox).
- **GameServer-Reborn** (GPL-3.0, Node.js/Express + SQLite, ~58 commits, last update 2026): a private server that speaks the original game protocol (protobuf, `TappedOut.proto`) to a **patched APK**. Needs the DLC folder. Has admin and user dashboards (accounts, town import/export, events). It does **not** contain client logic — the real game client is still the EA client.
- **Patch-Apk**: bash script that rewrites server URLs in the APK.
- **DLC-Downloader**: Python script that downloads DLC tiers/languages from EA's CDN.
- **GameplayConfig-Downloader**: downloads the server-side `GameplayConfig` as JSON (archived read-only Jan 2025).
- **Lesson for us**: the server only stores towns and validates actions; data is data-driven and cached as separate DLC. For an independent browser game the interesting part is the **data-driven design** (buildings/characters/quests as data), not the protocol. Not reusable: the patched APK path (redistributes EA code, needs the original servers/assets).

## 5. Technical analysis of Tapped Out Untapped

- MIT-licensed **native Windows port** (1.1 beta, created Dec 2026, 737 commits). It does **not** re-implement the game: it builds the player's own APK on the PC.
- Engine facts from the README: the original renderer, simulation and town live in one 28 MB ARM64 library, `libscorpio.so` (Bight Games "Scorpio" engine). A loader maps it, a lifter translates ARM64 to C, a Win32/OpenGL/OpenAL shim replaces Android. Hooks add desktop features.
- Useful design ideas confirmed by its feature list: mouse click = tap, click outside dialog closes it, drag/WASD pans, wheel zooms with **configurable min/max zoom**, **icons that stay in proportion to zoom**, store with **grid view, categories, filtering and sorting**, enhanced job list with sorting/filtering, quick reward pickup, town census, autosave/offline server, `F1` settings, `Esc` = Android back, fullscreen, "Springfield always green" option.
- Dependencies: sp00nznet's `tsto-springfield` offline server (based on d-fens' `tsto_server`), Project Springfield community server.
- **Lesson for us**: adopt the PC-quality-of-life list (category grid store with search/sort, pinch/wheel zoom with wide range, zoom-stable bubbles, click-outside-closes, keyboard shortcuts, settings). Do not depend on the APK, the original engine or the community servers — the browser revival must stand alone.

## 6. Proposed game architecture

```
index.html            shell + HUD markup
styles.css            responsive UI (mobile-first, desktop side panel)
manifest.webmanifest, sw.js, icons/   PWA (installable, offline cache)
src/
  main.js             boot: load save, build game, start loop
  data/               pure data (no logic, no DOM)
    levels.js         XP table, level-up quotes, donut rewards
    buildings.js      buildings + decorations + roads (categories, size, cost, income, art palette)
    characters.js     characters (look, unlock rule, tasks)
    quests.js         quest chains (steps, rewards, unlock lists, dialogue)
    achievements.js   achievements + daily challenge pool
  core/               game logic, no rendering
    storage.js        IndexedDB (localStorage fallback), 3 slots, import/export
    economy.js        cash/donuts/XP/levels, conform-o-meter, reward formulas
    quests.js         quest activation, step evaluation, rewards
    progress.js       achievements + daily challenges
    game.js           state, actions (build, move, store, collect, assign, rotate…), tick
  render/
    art.js            original procedural artwork (iso buildings, decorations, characters)
    renderer.js       camera, terrain layer, depth sorting, hit-testing, effects
  input/controls.js   pointer/touch/wheel/keys → camera + tap intents
  ui/ui.js            HUD + panels (shop, inventory, character, building, quests, menu, dialogs)
```

- **No build step**: plain ES modules. Deploys as static files to GitHub Pages, Netlify, Cloudflare Pages or any static host. Runs from a simple `python3 -m http.server`.
- **Rendering**: hand-written Canvas 2D isometric renderer instead of Phaser/PixiJS. Reason: the scene is one fixed-angle isometric grid; a custom renderer gives full control over depth sorting, zoom-stable bubbles, terrain caching and procedural art, and adds zero dependencies and little download size. Evaluated and rejected: Phaser 3 (good engine, but its arcade physics/tilemap features are not needed and its bundle is several hundred KB; all art would still be procedural).
- **Timers** use absolute timestamps (`Date.now()`), so progress continues while the tab is closed and resumes after refresh.
- **State is plain JSON** — easy to save, export and later sync to an optional cloud.

## 7. Rendering design

- 2:1 isometric tiles, 64×32 px at zoom 1. `world(tx,ty,z) = ((tx-ty)*32, (tx+ty)*16 - z)`.
- Terrain (grass, nature border, roads, pavement) is pre-rendered into an offscreen layer canvas and blitted with the camera transform; it is rebuilt only when the town grid changes.
- Objects (buildings, decorations, characters, floating texts) are drawn each frame in depth order `x+y` (south corner for footprints).
- Zoom range 0.45–2.0. Zoom is applied around the pointer / pinch midpoint. Camera is clamped to the land bounds.
- Bubbles (cash, quest "!", ready task) are drawn in screen space so they stay readable at any zoom.
- Hit testing: screen→tile conversion; characters tested first by screen-space distance; then objects by footprint, newest/topmost first.

## 8. Data structures

```js
// Building / decoration definition (src/data/buildings.js)
{
  id: 'simpson_house', name: 'Simpson House', cat: 'residential',
  size: [4, 4],                 // tiles [w, d] at rotation 0 (swapped at rotation 1)
  cost: 135, currency: 'cash',  // or 'donut'
  buildTime: 6,                 // seconds
  level: 1, requiresQuest: null,
  income: { cash: 3, xp: 1, interval: 45 },   // seconds until collectable; null for decor
  unlocks: ['lisa'],            // character ids unlocked when built
  conform: { cat: 'indolence', points: 10 },
  unique: true, sell: 33,
  art: { kind: 'house', walls: '#f3d7a3', roof: '#b5651d', ... },
  desc: '...'
}

// Character definition (src/data/characters.js)
{
  id: 'homer', name: 'Homer Simpson',
  unlock: { type: 'default' },          // or { type:'building', building:'kwik_e_mart', quest:'...' }
  look: { skin:'#ffd90f', hair:'bald', shirt:'#ffffff', pants:'#2f5fa8', ... },
  tasks: [ { id:'cleanup', name:'Clean Up the Backyard', seconds:60, cash:6, xp:2, building:null } ]
}

// Instance in the save (state.objects[])
{ uid, kind:'building'|'decor'|'road', id, x, y, rot:0, state:'building'|'ready', since, builtAt, lastCollect }

// Save document (state)
{ version, slot, name, createdAt, updatedAt, playTime,
  cash, donuts, xp, level,
  grid:{w,h}, landLevel,
  objects:[...], inventory:[{id,kind}],
  chars:{ homer:{x,y,state:'idle'|'walking'|'working'|'done', taskId, since, endsAt, quest, path, ...} },
  quests:{ active:{}, done:[], base:{} },
  achievements:{}, daily:{date, items, base},
  stats:{...}, settings:{...}, flags:{...} }
```

## 9. Save system

- **IndexedDB** database `tsto-revival`, store `saves`, one record per slot (`slot1`, `slot2`, `slot3`) holding the state JSON and a small metadata block (level, cash, buildings, updatedAt). Active slot stored in a `meta` record.
- Fallback to `localStorage` if IndexedDB is not available (private mode on old iOS).
- Autosave every 5 s when the state is dirty, and on `visibilitychange`/`pagehide`. `beforeunload` is not relied on (unsafe on mobile).
- Resume after refresh: state is loaded, all timers resolve from timestamps (construction finishes, tasks complete and become collectable while offline).
- Export / import the save as a JSON file. Multiple slots in the menu. No cloud save in this version (hook: `storage.save` is the single write point).

## 10. Milestone plan

| Milestone | Content | Status in this delivery |
|---|---|---|
| 1 — Playable Springfield | Isometric map, pan/zoom (mouse, touch, pinch, wheel, keys), terrain, roads/pavement, Simpson House + several buildings, placement ghost + collision + rotation, move/store, Homer, task assignment, timers, reward collection, cash, IndexedDB saving, resume after refresh | Built |
| 2 — Core systems | 30+ buildings/decor, 15 characters, character collection, building income, XP/levels with donuts and quotes, 16 quests, inventory, unlock rules, Conform-o-meter | Built |
| 3 — Original-style experience | Original-style HUD (level, XP bar, cash, donuts, task book, build/move/inventory buttons), character and building panels, quest dialogue, bubbles, floating rewards, character walking/animation, synthesized sound, shop categories | Built |
| 4 — Modern improvements | 3 save slots, export/import, shop search/sort, inventory search, edit mode, achievements, daily challenges, land expansion, settings, PWA install + offline cache | Built |
| 5 — Testing and deployment | Static-host ready; tested in headless Chromium (desktop + touch emulation); saving/loading, placement, tasks, economy verified | Automated smoke tests run; real iPhone/Android hardware not available in this environment |

## 11. Known limitations

- Real iPhone Safari / Android hardware was not available; tests ran in headless Chromium with mobile viewport and touch emulation.
- No cloud save, no friends/social features (the original needed EA servers).
- Footprints, build times (capped) and some late-game costs differ from the original for browser balance.
- Worked example values for some task rewards are estimates based on the verified time→reward curve.
- The Internet Archive packs were not downloaded/unpacked; the internal text format of the original data is unverified.
- Artwork is original and simpler than the original hand-drawn art; characters are stylised figures, not copies.
