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

## How to put a ZIP here on GitHub

1. Open `assets/inbox/` in the repository on GitHub.
2. Click **Add file** → **Upload files**.
3. Drag one ZIP (or PNG files) into the page, then click **Commit changes**.
4. Tell me the name of the ZIP in the chat.

I then download the ZIP, unpack it in a temporary folder, sort and rename the files into
`assets/game/...`, remove the ZIP from the repository, and check the result on the live site.

Notes:

- The GitHub web upload takes files up to 25 MB each. For a larger ZIP, split it into
  parts or upload the PNG files directly.
- The ZIP must be a real `.zip` file. A folder of PNG files also works.
- GitHub does not keep empty folders, so this `README.md` stays here.
