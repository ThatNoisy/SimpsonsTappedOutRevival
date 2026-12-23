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
```

- `<char>` is the character id: `homer`, `lisa`, `bart`, `marge`, `apu`, `ned`, `cletus`,
  `milhouse`, `willie`, `burns`, `moe`, `lovejoy`, `wiggum`, `skinner`, `frink`, `grampa`.
- Frame numbers start at `0` and count up with no gaps. The loader reads at most 6 `idle`
  frames and 12 `walk` frames, and stops at the first missing number.
- PNG with a transparent background. The character faces right; the game flips the picture
  for left. The feet touch the bottom edge of the image, centred horizontally.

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
