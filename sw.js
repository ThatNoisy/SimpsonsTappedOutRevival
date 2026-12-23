// Service worker: caches the app shell so the game starts offline after the first visit.
const CACHE = 'springfield-revival-v1';
const ASSETS = [
  './', './index.html', './styles.css', './manifest.webmanifest',
  './icons/icon.svg', './icons/icon-192.png', './icons/icon-512.png',
  './src/main.js',
  './src/data/levels.js', './src/data/buildings.js', './src/data/characters.js',
  './src/data/quests.js', './src/data/achievements.js',
  './src/core/storage.js', './src/core/economy.js', './src/core/quests.js',
  './src/core/progress.js', './src/core/game.js', './src/core/audio.js',
  './src/render/art.js', './src/render/renderer.js',
  './src/input/controls.js', './src/ui/ui.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
