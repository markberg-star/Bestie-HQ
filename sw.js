/* Bestie HQ service worker.
   HTML uses network-first so re-uploaded GitHub Pages files win.
   Icons use cache-first because app icons should be fast and stable offline. */

const VERSION = "bestie-hq-v1-2026-06-05-006";
const APP_CACHE = `${VERSION}-app`;
const ICON_CACHE = `${VERSION}-icons`;

const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=20260605-006",
  "./app.js?v=20260605-006",
  "./manifest.json?v=20260605-006"
];

const ICON_ASSETS = [
  "./icons/goldfish.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    Promise.all([
      caches.open(APP_CACHE).then((cache) => cache.addAll(APP_ASSETS)),
      caches.open(ICON_CACHE).then((cache) => cache.addAll(ICON_ASSETS))
    ])
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith("bestie-hq-") && key !== APP_CACHE && key !== ICON_CACHE)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(request)) {
    event.respondWith(networkFirst(request, APP_CACHE, "./index.html"));
    return;
  }

  if (isIconRequest(url)) {
    event.respondWith(cacheFirst(request, ICON_CACHE));
    return;
  }

  event.respondWith(networkFirst(request, APP_CACHE));
});

function isHtmlRequest(request) {
  return request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html");
}

function isIconRequest(url) {
  return url.pathname.includes("/icons/");
}

async function networkFirst(request, cacheName, fallbackUrl) {
  const cache = await caches.open(cacheName);
  try {
    const fresh = await fetch(new Request(request, { cache: "reload" }));
    if (fresh && fresh.ok) {
      cache.put(request, fresh.clone());
    }
    return fresh;
  } catch (error) {
    return (await cache.match(request)) || (fallbackUrl ? cache.match(fallbackUrl) : undefined) || Response.error();
  }
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const fresh = await fetch(request);
  if (fresh && fresh.ok) {
    cache.put(request, fresh.clone());
  }
  return fresh;
}
