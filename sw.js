// Lets the game open with no internet once it has been played once.
// Always tries the internet first (so updates arrive), and falls back to the saved copy.
// The pages themselves (index.html, phone.html, ...) are always re-checked with the website
// ("no-cache"): GitHub Pages lets browsers reuse a page for 10 minutes otherwise, which
// kept showing the old version after an update (owner, 2026-12-07). The game's other files
// (assets/) get a new name with every update, so they can come from the browser's cache.
const CACHE = 'bunnock-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  ),
);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  const fresh = !url.pathname.includes('/assets/');
  e.respondWith(
    (fresh ? fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req))
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true })),
  );
});
