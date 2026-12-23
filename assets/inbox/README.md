# Asset inbox — drop files here

Put any asset files in this folder: PNG, JPG, ZIP, sprite sheets, whole folders, any
file names, any order. You do not need to rename or sort anything.

When the files are here, tell me (the assistant). I will then:

1. Look at what is in this folder.
2. Sort and rename the files into the places the game reads:
   - characters: `assets/game/<id>/<id>_idle_0.png`, `<id>_walk_0.png`, ...
   - buildings:  `assets/game/buildings/<building_id>.png`
   - decor/roads: `assets/game/decor/<decor_id>.png`
   - map tiles:  `assets/game/map/...`
3. Connect them to the game and check them on the live site.

The game does not read this folder directly. It reads `assets/game/`. This folder is only
a drop zone, so the files can wait here until they are sorted.
