// =====================================================
//  TV Repair Kathmandu PWA — Enhanced Service Worker
// =====================================================

const CACHE_VERSION = "v4";
const CACHE_NAME = `tv-repair-ktm-${CACHE_VERSION}`;

const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/offline.html",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png"
];

// =====================================================
//  INSTALL — cache app shell
// =====================================================
self.addEventListener("install", (event) => {
  console.log("[SW] Installing…");

  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );

  // Do NOT skipWaiting — prevents reload loop
});

// =====================================================
//  ACTIVATE — clean old caches
// =====================================================
self.addEventListener("activate", (event) => {
  console.log("[SW] Activating…");

  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) =>
          key !== CACHE_NAME ? caches.delete(key) : null
        )
      )
    )
  );

  // Do NOT use clients.claim() — reduces forced reloads
});

// =====================================================
//  FETCH — smart caching
// =====================================================
self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);

  // Only manage requests for our domain
  if (url.origin !== location.origin) return;

  // ------------------------------------
  // 1) IGNORE PROTECTED ADMIN/API ROUTES
  // ------------------------------------
  if (url.pathname.startsWith("/api/repairs")) {
    return; // ⛔ Do not cache — prevents endless 401 errors
  }

  // ------------------------------------
  // 2) Cache Strategy for API content
  // ------------------------------------
  if (url.pathname.startsWith("/api/content")) {
    event.respondWith(networkWithCacheFallback(req));
    return;
  }

  // ------------------------------------
  // 3) Cache static assets (HTML/CSS/JS)
  // ------------------------------------
  if (req.method === "GET") {
    event.respondWith(staticCache(req));
    return;
  }
});

// =====================================================
// STATIC CACHE STRATEGY
// (cache first, fallback to network, fallback to offline.html)
// =====================================================
async function staticCache(req) {
  const cache = await caches.match(req);

  if (cache) return cache;

  try {
    const fresh = await fetch(req);
    const cacheStore = await caches.open(CACHE_NAME);
    cacheStore.put(req, fresh.clone());
    return fresh;
  } catch (err) {
    console.warn("[SW] Static fetch failed:", err);

    if (req.destination === "document") {
      return caches.match("/offline.html");
    }

    return new Response("Network error", {
      status: 408,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

// =====================================================
// API CACHE STRATEGY
// (network first, fallback to cache)
// =====================================================
async function networkWithCacheFallback(req) {
  try {
    const fresh = await fetch(req);
    const cache = await caches.open(CACHE_NAME);
    cache.put(req, fresh.clone());
    return fresh;
  } catch (err) {
    console.warn("[SW] API offline, using cached:", req.url);
    return caches.match(req);
  }
}

// =====================================================
// PUSH NOTIFICATIONS (future-ready)
// =====================================================
self.addEventListener("push", (event) => {
  if (!event.data) return;

  const data = event.data.json();

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192x192.png",
      badge: "/icons/icon-192x192.png",
    })
  );
});
