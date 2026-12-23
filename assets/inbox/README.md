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

- The GitHub web upload takes files up to 25 MB each.
- The ZIP must be a real `.zip` file. A folder of PNG files also works.
- GitHub does not keep empty folders, so this `README.md` stays here.

## ZIP bigger than 25 MB: split it into parts

GitHub stops a web upload of a file bigger than 25 MB. Both the inbox page and the
Releases page have this limit. So make the ZIP into parts of 20 MB or less, then upload
the parts to this folder like any other file.

In the browser, with no install: open
`https://thatnoisy.github.io/SimpsonsTappedOutRevival/tools/split-zip.html`, choose the ZIP,
and click **Split**. The page makes `name.zip.001`, `name.zip.002`, ... on your computer.
The file is not sent to any server. Upload the parts here.

With 7-Zip on Windows:

1. Right-click the ZIP, then click **7-Zip** → **Add to archive...**.
2. Set **Archive format** to `zip`.
3. In **Split to volumes, bytes**, type `20M`.
4. Click **OK**. You get files such as `sprites.zip.001`, `sprites.zip.002`, `sprites.zip.003`.
5. Upload all parts to `assets/inbox/`, then tell me their names in the chat.

On macOS, in Terminal: `split -b 20m sprites.zip sprites.zip.part-` makes the parts.

A simpler way: make one ZIP for each character or for each folder, if each one is under
25 MB.

I then join the parts, unpack the ZIP in a temporary folder, sort and rename the files into
`assets/game/...`, remove the parts from the repository, and check the result on the live
site.

Another way that also works: send me a public download link (for example Google Drive,
Dropbox or WeTransfer) in the chat.
