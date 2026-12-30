// Basic service worker: shows the offline page when there is no connection.
// It never caches API data or logged-in pages. Bump VERSION to clear old caches.
const VERSION = "v3";
const CACHE = `homie-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_ENTRIES = 160;

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      const response = await fetch(OFFLINE_URL, { cache: "reload" });
      if (!response.ok) throw new Error("Offline page could not be cached");
      const html = await response.clone().text();
      await cache.put(OFFLINE_URL, response);
      // File names change on every build, so read them from the page itself.
      const assets = new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g) ?? []);
      assets.add("/brand/homie-mark.png");
      await Promise.allSettled([...assets].map((url) => cache.add(url)));
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith("homie-") && n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => (await caches.match(OFFLINE_URL)) ?? Response.error()),
    );
    return;
  }

  // Build files have a unique hash in their name, so a cached copy is always correct.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/brand/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE);
        const hit = await cache.match(request);
        if (hit) return hit;
        const response = await fetch(request);
        if (response.ok) event.waitUntil(store(cache, request, response.clone()));
        return response;
      })(),
    );
  }
});

async function store(cache, request, response) {
  await cache.put(request, response);
  const keys = await cache.keys();
  // Drop the oldest visited files first, but always keep the offline page.
  const extra = keys.filter((k) => new URL(k.url).pathname !== OFFLINE_URL).slice(0, Math.max(0, keys.length - MAX_ENTRIES));
  await Promise.all(extra.map((k) => cache.delete(k)));
}
