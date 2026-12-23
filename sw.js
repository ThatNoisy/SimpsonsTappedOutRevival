// Service worker: caches the app shell so the game starts offline after the first visit.
// All paths are relative, so this works in a domain root and in a sub-folder (GitHub Pages).
const CACHE = 'springfield-revival-v11';
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './src/main.js',
  './src/data/levels.js', './src/data/buildings.js', './src/data/characters.js',
  './src/data/quests.js', './src/data/achievements.js',
  './src/core/storage.js', './src/core/economy.js', './src/core/quests.js',
  './src/core/progress.js', './src/core/game.js', './src/core/audio.js',
  './src/render/renderer.js', './src/render/sprites.js',
  './src/render/art/index.js', './src/render/art/helpers.js',
  './src/render/art/buildingsA.js', './src/render/art/buildingsB.js',
  './src/render/art/decor.js', './src/render/art/characterArt.js',
  './src/input/controls.js',
  './src/ui/ui.js', './src/ui/menus.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // Add files one by one: one missing file must not stop the whole cache.
      .then((c) => Promise.all(ASSETS.map((url) => c.add(url).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return; // always get the worker from the network
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then((res) => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      if (req.mode === 'navigate') {
        const shell = await caches.match('./index.html');
        if (shell) return shell;
      }
      return Response.error();
    })
  );
});
