// Optional sprite frames supplied by the project owner.
// Files live in:  assets/game/<charId>/<charId>_<anim>_<n>.png
//   <charId>  one of the ids below (homer, lisa, bart, ...)
//   <anim>    idle  (frames 0..5)  or  walk  (frames 0..11)
//   <n>       frame number, starting at 0 and counting up with no gaps
// A missing file is fine: the game falls back to the drawn figures.
const IDS = [
  'homer', 'lisa', 'bart', 'marge', 'apu', 'ned', 'cletus', 'milhouse',
  'willie', 'burns', 'moe', 'lovejoy', 'wiggum', 'skinner', 'frink', 'grampa',
];
const MAX = { idle: 6, walk: 12 };

// Filled by preloadSprites(): id -> { idle: [Image], walk: [Image] }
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
  for (let i = 0; i < MAX[anim]; i++) {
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
      if (idle.length || walk.length) SPRITE_STORE[id] = { idle, walk };
    }));
    return SPRITE_STORE;
  })();
  return started;
}
