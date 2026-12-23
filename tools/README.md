# Tools: asset catalog, importer and dashboard

## What this is

A small workflow for bringing sprite sheets into the game. It has three parts:

| File | What it does |
|---|---|
| `assets/catalog.json` | Catalog of the sheets wanted from The Spriters Resource: name, category, section, game id, source page, format, status, match patterns. 75 entries. |
| `tools/import_assets.py` | Imports the files that the project owner put in `assets/inbox/` into the local asset library `assets/library/` (not in Git). Python 3, no extra packages. |
| `tools/asset-dashboard.html` | Dashboard page: discovered, imported, awaiting, failed, skipped, current category, progress, recent log, Resume button. Reads the two JSON files above. Live at `https://thatnoisy.github.io/SimpsonsTappedOutRevival/tools/asset-dashboard.html`. |
| `tools/split-zip.html` | Splits a ZIP bigger than 25 MB into parts of 20 MB in the browser, for the GitHub upload limit. |

## What the importer does NOT do

It does not download anything from the internet. It does not collect the Spriters Resource
listings either. The Spriters Resource help page says that batch downloading is not
available ("Can I download all assets from a game at once? No, batch downloading is not
available."), and the assets there are kept for personal, non-commercial projects. The
catalog only stores names and links; the download step stays in the owner's browser.

## Workflow

1. Open the sheet page from the dashboard table (column "Source page") and download the
   PNG or ZIP in the browser.
2. Upload the file to `assets/inbox/` on GitHub. ZIP bigger than 25 MB: split it first with
   `tools/split-zip.html` and upload the parts (`name.zip.001`, `.002`, ...). Keep the site
   file name: the importer matches the upload with the catalog entry by the name.
3. Run the importer in the project folder:

   ```sh
   python3 tools/import_assets.py            # import what is waiting in assets/inbox
   python3 tools/import_assets.py --dry-run  # show the plan, change nothing
   python3 tools/import_assets.py --delay 0.5   # pause between candidates (seconds)
   ```

4. Commit `assets/catalog.json`, `assets/import-log.json`, `assets/import-state.json`
   (the library itself stays local and ignored by Git). Push. The dashboard shows the new
   numbers after the site deploy.

## How the importer behaves

- Inputs in `assets/inbox/`: single `.png`, single `.zip`, and split parts
  `*.zip.001`, `.002`, ... (joined in order; an incomplete part run is refused with an
  error).
- Each candidate is matched to a catalog entry by the `match` patterns (case-insensitive
  file name patterns, for example `*simpson house*`). No match: the file is left in the
  inbox and logged as skipped.
- ZIPs are unpacked into `assets/library/<category>/<key>/` with the original folder
  structure, file names, PNG data and transparency untouched. Unsafe ZIP paths (absolute
  or containing `..`) are refused and logged; the ZIP stays marked failed.
- Duplicates: every candidate gets a SHA-256 hash. A file that was imported before is
  skipped and logged ("same file already imported"). A re-run of the importer resumes: it
  skips imported files and only takes new ones. A ZIP is unpacked into a clean target
  folder, so an interrupted unpack cannot leave a half folder.
- Errors are logged per candidate; one bad file does not stop the run. Exit code 1 when
  at least one candidate failed.
- A part larger than 25 MB gets a warning (GitHub upload limit), it is still imported.
- `--delay` waits between candidates (for a slow disk or for testing); local file copies
  need no delay.

## Asset storage: what goes to Git and what does not

- **Not in Git:** `assets/library/` (the unpacked sheets, for example 3,004 Homer files,
  58 MB). It is in `.gitignore` and can be rebuilt from the inbox uploads at any time by
  running the importer again.
- **In Git (small):** `assets/catalog.json`, `assets/import-log.json`,
  `assets/import-state.json` (a few KB), this script, the dashboard.
- **Game art that the game uses:** only the chosen, aligned frames go to
  `assets/game/<char>/` (Homer: 29 files, 220 KB). That is what the live site loads.
- **Git LFS:** not used, and not recommended here. GitHub Pages serves the repository
  files as they are and does not move LFS content; LFS also has a monthly traffic quota.
  Keeping the big source sheets out of Git (inbox parts, or Release assets) and committing
  only the frames the game shows keeps the repository small.
- Uploads already in the inbox (the three Homer ZIP parts, 53 MB) are tracked in Git as
  they are; they can be removed later when no more frames are needed from them.

## Limits of the catalog

The catalog was built from the public listing pages that a reader tool could read on
2026-12-23 (the site answers HTTP 403 to plain scripted fetches). 75 wanted sheets are
listed. The site has 4,108 sheets in total; the sections and counts are in
`assets/catalog.json` under `site_section_counts`. Entries marked "link not confirmed" or
"to check" exist on the site under that section, but the exact page link or file format
was not seen. Add or change entries in `assets/catalog.json` freely: `key`, `name`,
`category`, `source_page`, `format`, `match`, `note`.
