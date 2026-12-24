// The test copy of Pachamama Explorers has ended. On phones that opened it, this
// replaces its offline worker: it deletes the test copy's files, removes itself and
// opens the published game. Saved progress is shared with that game and is kept.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      const old = names.filter((name) => name.startsWith('pachamama-explorers:/pachamama-bros-test/:'));
      await Promise.all(old.map((name) => caches.delete(name)));
      await self.clients.claim();
      const pages = await self.clients.matchAll({ type: 'window' });
      await self.registration.unregister();
      await Promise.all(pages.map((page) => page.navigate('../pachamama-bros/').catch(() => undefined)));
    })()
  );
});
