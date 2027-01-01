/**
 * Offline play. The build fills in the two constants (scripts/lib/offline-plugin.ts):
 * every file of the game, and a version that changes whenever one of them does.
 *
 * A new version is fetched in the background and serves the next page that is
 * opened. A page that is already open plays on with the code it has. It can only
 * still ask for photos and fonts, and the new version has them under the same names.
 */
const VERSION = "bfcb76e4da73";
const FILES = ["./","assets/baloo-2-latin-800-normal-BbF3Etk1.woff2","assets/baloo-2-latin-ext-800-normal-C_Iwmf1s.woff2","assets/index-CFMuQfAg.js","assets/index-CRLJvsVT.css","assets/nunito-latin-600-normal-Br8yIETf.woff2","assets/nunito-latin-700-normal-Dort48En.woff2","assets/nunito-latin-800-normal-Dz8SOQK_.woff2","assets/nunito-latin-900-normal-BVB1fGs6.woff2","assets/nunito-latin-ext-600-normal-Dd9Zuxh1.woff2","assets/nunito-latin-ext-700-normal-BWeMsAzO.woff2","assets/nunito-latin-ext-800-normal-CtU8tJOV.woff2","assets/nunito-latin-ext-900-normal-Dllsvgjo.woff2","crops/aguaje.webp","crops/aji-amarillo.webp","crops/asai.webp","crops/avocado.webp","crops/cacao.webp","crops/camu-camu.webp","crops/cape-gooseberry.webp","crops/cassava.webp","crops/cherimoya.webp","crops/granadilla.webp","crops/lucuma.webp","crops/maca.webp","crops/passion-fruit.webp","crops/peach-palm.webp","crops/potato.webp","crops/purple-corn.webp","crops/quinoa.webp","crops/sancayo.webp","crops/tree-tomato.webp","crops/tumbo.webp","crops/tuna.webp","favicon.svg","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","index.html","manifest.webmanifest"];

// The folder is part of the name, so that a test copy and the published game,
// side by side on one site, never delete each other's files.
const PREFIX = `pachamama-explorers:${new URL(self.registration.scope).pathname}:`;
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  // Without this, one forgotten tab would keep every new tab on the old version.
  self.skipWaiting();
  // 'reload' skips the browser's own cache, which could hold a file of the last version.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  // The site that hosts the game shares this storage: delete only the game's own old files.
  event.waitUntil(
    caches
      .keys()
      .then((names) => names.filter((name) => name.startsWith(PREFIX) && name !== CACHE))
      .then((old) => Promise.all(old.map((name) => caches.delete(name))))
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      // The page's address can carry ?lang=es, and a server can say `Vary: Origin`;
      // the files are the same either way.
      const saved = await cache.match(request, {
        ignoreSearch: request.mode === 'navigate',
        ignoreVary: true,
      });
      return saved || fetch(request);
    })
  );
});
