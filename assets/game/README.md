# Sprite files (optional, supplied by the project owner)

The game draws all characters itself. If the PNG files described below exist, the game
uses them instead of the drawn figure for that character. If a file is missing, the
drawn figure stays.

## Folder and file names

```
assets/game/<char>/<char>_idle_0.png
assets/game/<char>/<char>_idle_1.png
...
assets/game/<char>/<char>_walk_0.png
assets/game/<char>/<char>_walk_1.png
...
assets/game/<char>/<char>_work_0.png        (optional: generic working loop)
assets/game/<char>/<char>_work_<task>_0.png (optional: working loop for one task id)
assets/game/<char>/<char>_done_0.png        (optional: pose played once after a task)
```

- `<char>` is the character id: `homer`, `lisa`, `bart`, `marge`, `apu`, `ned`, `cletus`,
  `milhouse`, `willie`, `burns`, `moe`, `lovejoy`, `wiggum`, `skinner`, `frink`, `grampa`.
- Frame numbers start at `0` and count up with no gaps. The loader reads at most 6 `idle`
  frames and 12 frames for each other set, and stops at the first missing number.
- PNG with a transparent background. The character faces right; the game flips the picture
  for left. The feet touch the bottom edge of the image, centred horizontally.
- The game uses the sets like this:
  - `idle`: standing still.
  - `walk`: walking to a task or around town (8 frames per second).
  - `work_<task>`: working on that task (6 frames per second). Used while the character does
    the task. The task ids are in `src/data/characters.js` (for Homer: `cleanup`, `snack`,
    `kwikemart_snack`, `nap`, `moes`, `plant_shift`).
  - `work`: working loop for every task that has no `work_<task>` loop.
  - `done`: pose that plays one time (8 frames per second) when a task is finished, then
    the character stands idle until the player collects.
- A missing set is fine. The game then uses `idle` frames (or the drawn figure).

## Canvas size

- `idle` and `walk` of one character: canvas 110x214. Feet on the bottom row (y = 213),
  torso centre on column 55. Do not scale a frame: only pad it, so every frame has the
  same scale.
- `work_<task>`, `work` and `done`: one canvas per set, tall enough for the widest frame
  (Homer: `work_cleanup` 120x214, `work_moes` 160x214, `done` 140x214). Same height 214,
  feet on row 213, and the ground contact (middle of the bottom 8 rows) on the centre
  column. The game draws every frame on the character position, so the centre column is
  the anchor.
- Example: Homer's `work_cleanup` frames come from the Tapped Out "Clean Up Springfield"
  frames (`homer_pick_trash_active_image_*`), `work_moes` from "Drink Beer"
  (`homer_drink_beer_image_*`), `done` from "Job Done" (`homer_victory_pose_image_*`).

## Example: Homer

```
assets/game/homer/homer_idle_0.png
assets/game/homer/homer_idle_1.png
assets/game/homer/homer_idle_2.png
assets/game/homer/homer_walk_0.png
assets/game/homer/homer_walk_1.png
...
```

## Scale in the game

A character sprite is drawn 112 world pixels tall (about 1.1 tiles wide at zoom 1).
Kids (`lisa`, `bart`, `milhouse`) are drawn at 82% of that.

## Source and permission

Sprites in this folder come from the project owner, who states that EA gave permission to
use the art in this project. Write the date and the terms of that permission here:

- Source:
- Permission:
- Date:
