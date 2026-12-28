// Service worker Dompet. Naikkan CACHE bersamaan dengan APP_BUILD di index.html setiap rilis.
const CACHE = 'dompet-1.17.5';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png', './assets/toy-cloud.webp', './assets/toy-cardboard.webp', './assets/toy-astronaut.webp', './assets/toy-raincoat.webp', './assets/toy-crown.webp', './assets/toy-robot.webp', './assets/collectible-01-box-flag.webp', './assets/collectible-02-matchbox-sleeper.webp', './assets/collectible-03-clock-key.webp', './assets/collectible-04-mushroom-wanderer.webp', './assets/collectible-05-newspaper-child.webp', './assets/collectible-06-astronaut.webp', './assets/collectible-07-raincoat-child.webp', './assets/collectible-08-little-gardener.webp', './assets/collectible-09-moon-watcher.webp', './assets/collectible-10-cloud-dreamer.webp', './assets/collectible-11-fox-mask.webp', './assets/collectible-12-windup-robot.webp', './assets/collectible-13-clock-burden.webp', './assets/collectible-14-paper-sailor.webp', './assets/collectible-15-teacup-sleeper.webp', './assets/collectible-16-top-hat-birdkeeper.webp', './assets/collectible-17-lantern-wanderer.webp', './assets/collectible-18-star-hugger.webp'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first untuk file milik sendiri; kalau offline pakai cache.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(
    fetch(r)
      .then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(r, copy)); }
        return res;
      })
      .catch(() => caches.match(r).then(m => m || caches.match('./index.html')))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
      for (const c of cs) if ('focus' in c) return c.focus();
      return self.clients.openWindow('./');
    })
  );
});
