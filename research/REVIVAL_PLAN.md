# Visual revival plan — The Simpsons: Tapped Out (browser revival)

Date: 2026-12-23. This plan covers the request: use the Spriters Resource collection
(https://www.spriters-resource.com/mobile/thesimpsonstappedout/) as the visual reference and
move the game from drawn-in-code art to original-style art from real sprite files.

**Rule for all art in this project:** the assistant never downloads files from the Spriters
Resource site. The project owner downloads the sheets and uploads them to `assets/inbox/`
(files, ZIPs up to 25 MB, or ZIP parts from `tools/split-zip.html`). The assistant then
sorts, aligns and connects them. Reason: the site holds pictures copied out of the game and
the assistant cannot check the rights from here.

---

## 1. Current codebase (inspected 2026-12-23, commit `abf24cc`)

| Part | Where | State |
|---|---|---|
| Engine | none (no framework, no build step); ES modules + Canvas 2D | works |
| Loop | `src/main.js` — rAF loop, `game.update(dt, Date.now())`, `renderer.render(now)` | works |
| Game logic | `src/core/game.js` (~723 lines): build, place, move, store, sell, buy land, collect building income, assign/collect tasks, XP, levels, unlock | works |
| Data | `src/data/`: `buildings.js` (34 buildings, 2 tile types, 14 decorations), `characters.js` (16 characters, tasks), `quests.js`, `levels.js`, `achievements.js` | works |
| Art | `src/render/art/`: `characterArt.js` (drawn characters), `buildingsA.js`, `buildingsB.js` (drawn buildings), `decor.js` (drawn decor), `index.js` (dispatcher + thumbnails) | drawn in code, except the sprites below |
| Sprites | `src/render/sprites.js` + `assets/game/<char>/` — characters use PNG frames when present (idle, walk, work_<task>, done). Homer has real frames. | partly real art |
| Renderer | `src/render/renderer.js` (~665 lines): isometric terrain canvas, depth sort, buildings/decor/chars, bubbles, labels, camera, zoom, grid | works |
| Input | `src/input/controls.js`: pointer, multi-touch pinch, wheel, keys, tap intents, placement | works |
| UI | `src/ui/ui.js` + `menus.js` + `index.html` + `styles.css`: HUD (level, XP, cash, donuts), shop, character panel, quests, dialogs, save menu | works, drawn/CSS style |
| Save | `src/core/storage.js` — IndexedDB with localStorage fallback, autosave, export/import | works |
| PWA / apps | `sw.js` (cache v11), manifest, `desktop/` (Electron), `mobile/` (Capacitor) | work |

### Brief items: present or missing

| Brief item | Now |
|---|---|
| Build and place buildings | yes |
| Move and remove decorations | yes (move, store, sell) |
| Expand the playable Springfield | yes (`buyLand`) |
| Collect building income | yes |
| Earn XP and level up | yes |
| Unlock characters and buildings | yes (levels, buildings, quests) |
| Assign tasks, show progress and rewards | yes (walk to task, working state, timer bar, reward bubble) |
| Save town and progress | yes |
| Mobile touch controls | yes (pointer + pinch) |
| Original-style art for buildings / decor / terrain / roads / portraits / UI | **missing: needs sprite files** |
| Character sprites for the 15 other characters | **missing: needs sprite files** |

So the gameplay systems asked for already exist. The gap to the brief is **visual**: art
files and the code to draw them.

---

## 2. Reference site: what is there (read 2026-12-23)

Site: https://www.spriters-resource.com/mobile/thesimpsonstappedout/ — 4,108 assets.
A reader tool could read the listing pages; the site answers HTTP 403 to the plain
fetcher, so some lists are only partly confirmed. Sheet names below are copied from the
site.

| Section | Sheets | Examples confirmed on the site |
|---|---:|---|
| Buildings | 1,232 | Simpson House, Flanders House, Kwik-E-Mart, Moe's Tavern, Springfield Elementary, Control Building, Cooling Towers, First Church of Springfield, Town Hall, Springfield Library |
| Decorations | 1,717 | Donut Statue, Donut Fence, Constant Fountain, Chariot, Covered Bridge |
| Homer Simpson | 55 | Homer (folder ZIP, 52 MB, 3,004 files — already in the game), Anime Homer, Pixel Homer |
| Marge Simpson | 26 | Marge (231 KB PNG), Anime Marge, Baby Marge |
| Bart Simpson | 35 | General Bart, Goblin Bart, Jockey Bart, … |
| Lisa Simpson | 32 | Cool Lisa, Elf Lisa, Filmmaker Lisa, … |
| Maggie Simpson | 9 | Maggie, Outlands Maggie, Prairie Maggie |
| Grampa | 13 | Toreador Grampa, Young Grampa Simpson |
| Other Characters | 964 | Apu, Cletus, Canadian Flanders, Manacek (folder ZIP), Baron Burns, Snake, Barney, Bumblebee Man, … |
| Character Portraits | 12 | The Simpsons, Simpsons Babies, Love and War, Springfield Enlightened, Treehouse of Horror XXXI, All This Jazz, Apu's Family, Blargsgiving, Foodie Fight, Game of Games |
| Character Conversation Icon | 1 | (name not seen) |
| Title Screen Artworks | 1 | Fears of a Clown (not fully confirmed) |
| Minigames | 2 | Scratch-R Ticket, Sideshow You |
| Tiles | 9 | River |

Asset pages: a single-image sheet has a PNG download link; a multi-file sheet (marked
"folder_zip", e.g. Homer) is one ZIP of PNG files in folders.

Not confirmed: the other 8 Tiles sheets, the base sheets for Ned Flanders, Milhouse, Willie,
Burns, Moe, Lovejoy, Wiggum, Skinner, Frink, and whether Bart/Lisa/Marge/Maggie have ZIP
packs like Homer. The owner sees those lists directly on the site.

---

## 3. Upload wishlist (the owner downloads, the assistant integrates)

Upload the files as they come from the site, with the site file name. No renaming needed.
ZIPs bigger than 25 MB: split first with `tools/split-zip.html` and upload the parts to
`assets/inbox/`. Then tell me the file names.

### Priority 1 — Buildings (one PNG sheet per building)

Confirmed sheet names and page links:

| Site sheet | Game id | Link |
|---|---|---|
| Simpson House | `simpson_house` | /asset/233812/ |
| Flanders House | `flanders_house` | /asset/235446/ |
| Kwik-E-Mart | `kwik_e_mart` | /asset/235902/ |
| Moe's Tavern | `moes_tavern` | /asset/236108/ |
| Springfield Elementary | `springfield_school` | /asset/235448/ |
| Control Building | `control_building` | /asset/233533/ |
| Cooling Towers | `cooling_towers` | /asset/233527/ |
| First Church of Springfield | `first_church` | /asset/234701/ |
| Springfield Library | `springfield_library` | /asset/235088/ |

More buildings the game has (find the sheet with this name in Buildings): Brown House,
Purple House, Blue House, Van Houten House, Pink House, White House, Orange House, Muntz
House, The Java Server, The Gilded Truffle, Springfield Downs, Springfield Observatory,
Reactor Core, Police Station, Retirement Castle, Springfield Penitentiary, Duff Brewery,
Lard Lad Donuts, Aztec Theatre, Volcano Lair. If a sheet for one of them has a different
name on the site, upload it and tell me the name.

A single building sheet may hold several pictures (levels, states, snow). Send the whole
sheet as downloaded; I will cut it and show you the single building picture I take from it.

### Priority 2 — Main characters

| Site sheet | Game id | Note |
|---|---|---|
| Marge | `marge` | confirmed, /asset/235273/ |
| Bart, Lisa | `bart`, `lisa` | look for a "folder_zip" pack like Homer's; if none, the base sheet in the Bart / Lisa section |
| Any other sheet in Homer / Marge / Bart / Lisa / Maggie that you want as an outfit | — | later, not now |

### Priority 3 — Other characters

| Site sheet | Game id |
|---|---|
| Apu (/asset/229454/) | `apu` |
| Cletus (/asset/235304/) | `cletus` |
| Ned Flanders (look under "Flanders" in Other Characters) | `ned` |
| Milhouse | `milhouse` |
| Groundskeeper Willie | `willie` |
| Mr. Burns | `burns` |
| Moe | `moe` |
| Reverend Lovejoy | `lovejoy` |
| Chief Wiggum | `wiggum` |
| Principal Skinner | `skinner` |
| Professor Frink | `frink` |
| Grampa (Grampa section) | `grampa` |

Look for "folder_zip" packs first: they hold the full set of frames (idle, walk, tasks),
like Homer's pack.

### Priority 4 — Terrain, roads, water

- All 9 sheets in **Tiles** (River is /asset/258231/). I need the other 8 names; upload all
  9 sheets.
- Roads and pavement are not a confirmed section; if you see road/pavement sheets, upload
  them too.

### Priority 5 — Character portraits

- **The Simpsons** (/asset/143370/) and the other 11 sheets in **Character Portraits**.
- The 1 **Character Conversation Icon** sheet.

### Priority 6 — Decorations

Game decor ids: `oak_tree`, `big_tree`, `pine_tree`, `bush`, `flowers`, `hedge`, `fence`,
`bench`, `streetlamp`, `fountain`, `statue`, `billboard`, `gold_statue`, `donut_balloon`.
Send the matching sheets from Decorations (for example Donut Statue /asset/245026/, Donut
Fence /asset/245022/, a park bench, a fountain, trees). Send the site name; I map it.

### Priority 7 — Title screen and minigames

- **Fears of a Clown** (Title Screen Artworks, /asset/225657/ — not fully confirmed).
- **Scratch-R Ticket** (/asset/234584/), **Sideshow You** (/asset/234583/).

---

## 4. Asset library layout (what I build from the uploads)

```
assets/game/
  README.md                  formats and rules
  <char>/                    characters (exists): idle, walk, work_<task>, work, done
  buildings/<id>.png         one building picture, transparent, bottom = footprint centre
  buildings/<id>.json        optional: which picture and anchor, when one sheet holds several
  decor/<id>.png             one decoration picture
  tiles/<name>.png           terrain / road / river tile pictures
  ui/portraits/<char>.png    character portrait for HUD, panel and dialogs
  ui/title.png               title screen art
```

- Every consumer falls back to the current drawn art when a file is missing, so the game
  never breaks when art is partly missing.
- `assets/library.json` (generated): name, category, file, size → searchable asset library.
- All files keep their transparency. Padding only, no resampling, unless a sheet states
  another scale.

## 5. Phases (each phase is built, checked in the preview, then committed)

1. **Building sprites** — loader `src/render/buildingSprites.js`; `drawBuildingArt` uses
   `buildings/<id>.png` when present (drawn on the footprint, bottom anchored, soft shadow);
   construction/ghost/thumbnail reuse it. Test: place Simpson House, Kwik-E-Mart, check
   depth sorting, move, sell, thumbnail in the shop.
2. **Decor sprites** — same hook for `decor/<id>.png`.
3. **Character frames for more characters** — same pipeline as Homer (normalize frames to
   the 110x214 canvas; idle, walk, work_<task>, done).
4. **Portraits and UI** — `ui/portraits/<char>.png` in the HUD avatar, character panel,
   dialogs; title screen art on the start screen.
5. **Terrain tiles and roads** — tile pictures in the terrain canvas (grass, road,
   pavement, river/water); keep the isometric grid and the zoom.
6. **Decorations, title and minigame art** — as files arrive.

Order can change: whatever the owner uploads first gets built first.
