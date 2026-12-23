// Optional sprite frames supplied by the project owner.
// Files live in:  assets/game/<charId>/<charId>_<anim>_<n>.png
//   <charId>  one of the ids below (homer, lisa, bart, ...)
//   <anim>    idle           (frames 0..5)   standing still
//             walk           (frames 0..11)  walking, facing right
//             work           (frames 0..11)  working loop, used for every task that has no own loop
//             work_<task>    (frames 0..11)  working loop for one task id (for example work_nap)
//             done           (frames 0..11)  pose played once when a task is finished
//   <n>       frame number, starting at 0 and counting up with no gaps
// A missing file is fine: the game falls back to the drawn figures (and to idle frames).
import { CHARACTERS } from '../data/characters.js';

const IDS = [
  'homer', 'lisa', 'bart', 'marge', 'apu', 'ned', 'cletus', 'milhouse',
  'willie', 'burns', 'moe', 'lovejoy', 'wiggum', 'skinner', 'frink', 'grampa',
];
const MAX = { idle: 6, walk: 12, work: 12, done: 12 };

// Filled by preloadSprites(): id -> { idle: [Image], walk: [Image], work: [Image], done: [Image], workByTask: { taskId: [Image] } }
export const SPRITE_STORE = {};
let started = null;

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function probe(id, anim) {
  const out = [];
  const limit = MAX[anim] || MAX.work; // task loops (work_<task>) use the work limit
  for (let i = 0; i < limit; i++) {
    const img = await loadImage(`assets/game/${id}/${id}_${anim}_${i}.png`);
    if (!img) break;
    out.push(img);
  }
  return out;
}

/** Sprite set for a character id, or null when no files exist for it. */
export function getSprites(id) { return SPRITE_STORE[id] || null; }

/** Try to load every sprite file once. Never rejects. */
export function preloadSprites() {
  if (started) return started;
  started = (async () => {
    await Promise.all(IDS.map(async (id) => {
      const [idle, walk] = await Promise.all([probe(id, 'idle'), probe(id, 'walk')]);
      if (!idle.length && !walk.length) return; // no sprite files for this character: keep the drawn figure
      const [work, done] = await Promise.all([probe(id, 'work'), probe(id, 'done')]);
      const workByTask = {};
      const tasks = (CHARACTERS[id] && CHARACTERS[id].tasks) || [];
      await Promise.all(tasks.map(async (t) => {
        const frames = await probe(id, 'work_' + t.id);
        if (frames.length) workByTask[t.id] = frames;
      }));
      SPRITE_STORE[id] = { idle, walk, work, done, workByTask };
    }));
    return SPRITE_STORE;
  })();
  return started;
}
