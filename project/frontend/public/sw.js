/*
  TV Repair Kathmandu Service Worker
  ---------------------------------
  Offline/caching infrastructure only (no business-logic changes).

  Implemented strategies:
  - Navigation requests: NetworkFirst + cached /index.html fallback
  - API GET (/api/**): Stale-While-Revalidate (cache only successful JSON 200)
  - API mutations (POST/PUT/PATCH/DELETE /api/**): queue offline in IndexedDB + Background Sync replay
  - Images: CacheFirst + bounded cache (max entries + max age)
  - Static assets: CacheFirst with app shell precache
*/

const SW_VERSION = "v8";
const APP_SHELL_CACHE = `app-shell-${SW_VERSION}`;
const API_CACHE = "api-cache-v3";
const IMAGE_CACHE = "image-cache-v1";
const META_CACHE = `runtime-meta-${SW_VERSION}`;

const OFFLINE_DB_NAME = "offline-mutation-queue";
const OFFLINE_DB_VERSION = 1;
const OFFLINE_STORE = "offline-requests";
const SYNC_TAG = "offline-api-mutation-sync";

const APP_SHELL_URLS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/og/tv-repair-kathmandu.svg",
];

const API_MAX_ENTRIES = 100;
const API_MAX_AGE_SECONDS = 60 * 60 * 24; // 1 day
const IMAGE_MAX_ENTRIES = 200;
const IMAGE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

self.addEventListener("install", (event) => {
  event.waitUntil(precacheAppShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await cleanupOldCaches();
      await self.clients.claim();
      // Best-effort replay for browsers without Background Sync support.
      await replayQueuedMutations();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.mode === "navigate") {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  if (isApiRequest(url) && request.method === "GET") {
    if (isPublicCacheableApiRequest(url)) {
      event.respondWith(handleApiGetRequest(event, request));
    }
    return;
  }

  if (isApiRequest(url) && isMutationMethod(request.method)) {
    event.respondWith(handleApiMutationRequest(event, request));
    return;
  }

  if (isImageRequest(url, request)) {
    event.respondWith(handleImageRequest(request));
    return;
  }

  if (isStaticAssetRequest(url, request)) {
    event.respondWith(handleStaticAssetRequest(request));
  }
});

self.addEventListener("sync", (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(replayQueuedMutations());
  }
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "UNREAD_COUNT") {
    event.waitUntil(updateBadge(Number(event.data.count) || 0));
  }
});

self.addEventListener("push", (event) => {
  event.waitUntil(
    (async () => {
      const payload = parsePushPayload(event);
      await updateBadge(Number(payload.unreadCount) || 0);
      await self.registration.showNotification(
        payload.title || "TV Repair Kathmandu",
        {
          body:
            payload.body || payload.message || "You have a new notification.",
          icon: payload.icon || "/icons/icon-192x192.png",
          badge: "/icons/icon-192x192.png",
          tag:
            payload.notificationId || payload.link || "tv-repair-notification",
          data: {
            link: payload.link || "/notifications",
            notificationId: payload.notificationId || null,
            unreadCount: Number(payload.unreadCount) || 0,
          },
          vibrate: [80, 40, 80],
        },
      );
    })(),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const rawLink = event.notification.data?.link || "/notifications";
  const targetUrl = new URL(rawLink, self.location.origin).href;

  event.waitUntil(
    (async () => {
      if (new URL(targetUrl).origin !== self.location.origin) {
        await self.clients.openWindow(targetUrl);
        return;
      }

      const allClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });
      const sameOriginClients = allClients.filter(
        (client) => new URL(client.url).origin === self.location.origin,
      );

      for (const client of sameOriginClients) {
        await client.focus();
        client.postMessage({
          type: "OPEN_NOTIFICATION_LINK",
          link: new URL(targetUrl).pathname + new URL(targetUrl).search,
        });
        return;
      }

      await self.clients.openWindow(targetUrl);
    })(),
  );
});

function parsePushPayload(event) {
  if (!event.data) return {};
  try {
    return event.data.json();
  } catch {
    return { title: "TV Repair Kathmandu", body: event.data.text() };
  }
}

async function updateBadge(count) {
  try {
    if (
      "setAppBadge" in self.registration &&
      "clearAppBadge" in self.registration
    ) {
      if (count > 0) {
        await self.registration.setAppBadge(count);
      } else {
        await self.registration.clearAppBadge();
      }
    }
  } catch (error) {
    console.warn("[SW] Badge update failed:", error);
  }
}

async function precacheAppShell() {
  const cache = await caches.open(APP_SHELL_CACHE);
  await cache.addAll(APP_SHELL_URLS);

  try {
    // Parse current HTML to also precache built JS/CSS chunks.
    const response = await fetch("/index.html", { cache: "no-store" });
    const html = await response.text();
    const assetUrls = extractAssetUrlsFromHtml(html);
    if (assetUrls.length > 0) {
      await cache.addAll(assetUrls);
    }
  } catch (error) {
    console.warn("[SW] Could not precache dynamic assets:", error);
  }
}

function extractAssetUrlsFromHtml(html) {
  const assetSet = new Set();
  const assetPattern = /(?:src|href)=["']([^"']+)["']/g;

  let match = assetPattern.exec(html);
  while (match) {
    const assetPath = match[1];
    if (assetPath.startsWith("/") && !assetPath.startsWith("//")) {
      assetSet.add(assetPath);
    }
    match = assetPattern.exec(html);
  }

  return Array.from(assetSet);
}

async function cleanupOldCaches() {
  const expectedCaches = new Set([
    APP_SHELL_CACHE,
    API_CACHE,
    IMAGE_CACHE,
    META_CACHE,
  ]);
  const keys = await caches.keys();

  await Promise.all(
    keys.map((key) =>
      expectedCaches.has(key) ? Promise.resolve() : caches.delete(key),
    ),
  );
}

// 1) SPA route strategy: NetworkFirst with /index.html fallback.
async function handleNavigationRequest(request) {
  const cache = await caches.open(APP_SHELL_CACHE);
  const cachedIndex = await cache.match("/index.html");
  const requestUrl = new URL(request.url);
  const networkFetch = fetch(request).then(async (networkResponse) => {
    if (
      networkResponse.ok &&
      (requestUrl.pathname === "/" || requestUrl.pathname === "/index.html")
    ) {
      await cache.put("/index.html", networkResponse.clone());
    }
    return networkResponse;
  });

  try {
    return await Promise.race([
      networkFetch,
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("navigation-timeout")), 1200),
      ),
    ]);
  } catch {
    if (cachedIndex) {
      networkFetch.catch(() => undefined);
      return cachedIndex;
    }

    return new Response("Offline and no cached app shell available.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

// Static assets strategy: CacheFirst.
async function handleStaticAssetRequest(request) {
  const cached = await caches.match(request);
  if (cached) {
    return cached;
  }

  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(APP_SHELL_CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

// 2) API GET strategy: Stale-While-Revalidate.
async function handleApiGetRequest(event, request) {
  const cache = await caches.open(API_CACHE);
  const cacheKey = normalizedApiRequest(request);
  const cached = await cache.match(cacheKey);

  const revalidate = fetch(request)
    .then(async (networkResponse) => {
      if (shouldCacheApiResponse(networkResponse)) {
        await cache.put(cacheKey, networkResponse.clone());
        await writeMetadata(API_CACHE, cacheKey, Date.now());
        await trimCache(API_CACHE, API_MAX_ENTRIES, API_MAX_AGE_SECONDS);
      }
      return networkResponse;
    })
    .catch(() => undefined);

  if (cached) {
    event.waitUntil(revalidate);
    return cached;
  }

  const networkResponse = await revalidate;
  if (networkResponse) {
    return networkResponse;
  }

  return new Response(
    JSON.stringify({ message: "Offline and no cached data available." }),
    {
      status: 503,
      headers: { "Content-Type": "application/json" },
    },
  );
}

// 5) API mutation strategy: online pass-through, offline queue + sync.
async function handleApiMutationRequest(event, request) {
  try {
    return await fetch(request.clone());
  } catch {
    await queueOfflineRequest(request);
    event.waitUntil(registerBackgroundSync());

    return new Response(
      JSON.stringify({ success: true, offlineQueued: true }),
      {
        status: 202,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
}

// 3) Image strategy: CacheFirst with bounded cache.
async function handleImageRequest(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);

  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);
    if (response.ok || response.type === "opaque") {
      await cache.put(request, response.clone());
      await writeMetadata(IMAGE_CACHE, request, Date.now());
      await trimCache(IMAGE_CACHE, IMAGE_MAX_ENTRIES, IMAGE_MAX_AGE_SECONDS);
    }
    return response;
  } catch {
    return new Response("Image unavailable offline.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

function isApiRequest(url) {
  return url.pathname.startsWith("/api/");
}

function isPublicCacheableApiRequest(url) {
  const exactPublicPaths = new Set([
    "/api/blog/posts",
    "/api/products",
    "/api/reviews",
    "/api/health",
  ]);

  const publicPrefixes = [
    "/api/content",
    "/api/social-feed",
    "/api/socialMedia",
  ];

  if (url.pathname.includes("/comments")) return false;
  if (exactPublicPaths.has(url.pathname)) return true;

  return publicPrefixes.some(
    (prefix) =>
      url.pathname === prefix || url.pathname.startsWith(`${prefix}/`),
  );
}

function isMutationMethod(method) {
  return (
    method === "POST" ||
    method === "PUT" ||
    method === "PATCH" ||
    method === "DELETE"
  );
}

function isStaticAssetRequest(url, request) {
  return (
    url.origin === self.location.origin &&
    ["script", "style", "font", "worker"].includes(request.destination)
  );
}

function isImageRequest(url, request) {
  if (request.destination === "image") {
    return true;
  }

  const isLocalImagePath =
    url.origin === self.location.origin &&
    (url.pathname.startsWith("/uploads") || url.pathname.startsWith("/images"));

  const isCloudinary = url.hostname === "res.cloudinary.com";

  return isLocalImagePath || isCloudinary;
}

function normalizedApiRequest(request) {
  const url = new URL(request.url);
  url.hash = "";
  url.searchParams.delete("t");
  [...url.searchParams.keys()]
    .filter(
      (key) => key.toLowerCase() === "_" || key.toLowerCase() === "cachebuster",
    )
    .forEach((key) => url.searchParams.delete(key));

  const sortedParams = new URLSearchParams();
  [...url.searchParams.entries()]
    .sort(([aKey, aValue], [bKey, bValue]) =>
      aKey === bKey ? aValue.localeCompare(bValue) : aKey.localeCompare(bKey),
    )
    .forEach(([key, value]) => sortedParams.append(key, value));
  url.search = sortedParams.toString();

  return new Request(url.toString(), {
    method: "GET",
    credentials: "same-origin",
    mode: "same-origin",
    redirect: "follow",
  });
}

function shouldCacheApiResponse(response) {
  if (!response || response.status !== 200 || response.type === "opaque") {
    return false;
  }

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json");
}

async function trimCache(cacheName, maxEntries, maxAgeSeconds) {
  const cache = await caches.open(cacheName);
  const requests = await cache.keys();

  const entries = await Promise.all(
    requests.map(async (request) => ({
      request,
      timestamp: (await readMetadata(cacheName, request)) || 0,
    })),
  );

  const now = Date.now();
  const maxAgeMs = maxAgeSeconds * 1000;

  const expiredEntries = entries.filter(
    (entry) => entry.timestamp && now - entry.timestamp > maxAgeMs,
  );
  for (const entry of expiredEntries) {
    await cache.delete(entry.request);
    await deleteMetadata(cacheName, entry.request);
  }

  const remainingEntries = entries
    .filter(
      (entry) =>
        !expiredEntries.some(
          (expired) => expired.request.url === entry.request.url,
        ),
    )
    .sort((a, b) => a.timestamp - b.timestamp);

  const excessCount = remainingEntries.length - maxEntries;
  if (excessCount > 0) {
    for (const entry of remainingEntries.slice(0, excessCount)) {
      await cache.delete(entry.request);
      await deleteMetadata(cacheName, entry.request);
    }
  }
}

function metaKey(cacheName, request) {
  return `https://sw-meta.local/${cacheName}/${encodeURIComponent(request.url)}`;
}

async function writeMetadata(cacheName, request, timestamp) {
  const metadataCache = await caches.open(META_CACHE);
  const payload = JSON.stringify({ timestamp });
  await metadataCache.put(
    metaKey(cacheName, request),
    new Response(payload, { headers: { "Content-Type": "application/json" } }),
  );
}

async function readMetadata(cacheName, request) {
  const metadataCache = await caches.open(META_CACHE);
  const response = await metadataCache.match(metaKey(cacheName, request));
  if (!response) {
    return undefined;
  }

  try {
    const json = await response.json();
    return typeof json.timestamp === "number" ? json.timestamp : undefined;
  } catch {
    return undefined;
  }
}

async function deleteMetadata(cacheName, request) {
  const metadataCache = await caches.open(META_CACHE);
  await metadataCache.delete(metaKey(cacheName, request));
}

/* IndexedDB queue implementation for offline API mutations */
function openOfflineDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(OFFLINE_DB_NAME, OFFLINE_DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(OFFLINE_STORE)) {
        db.createObjectStore(OFFLINE_STORE, {
          keyPath: "id",
          autoIncrement: true,
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbRequestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function queueOfflineRequest(request) {
  const db = await openOfflineDb();
  const tx = db.transaction(OFFLINE_STORE, "readwrite");
  const store = tx.objectStore(OFFLINE_STORE);

  const headers = {};
  for (const [key, value] of request.headers.entries()) {
    headers[key] = value;
  }

  const body = await request.clone().text();

  const dedupeKey = await mutationDedupeKey(request.method, request.url, body);
  const existing = await idbRequestToPromise(store.getAll());
  if (
    Array.isArray(existing) &&
    existing.some((item) => item.dedupeKey === dedupeKey)
  ) {
    db.close();
    return;
  }

  store.add({
    url: request.url,
    method: request.method,
    headers,
    body,
    dedupeKey,
    timestamp: Date.now(),
  });

  await new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

  db.close();
}

async function mutationDedupeKey(method, url, body) {
  const raw = `${method}:${url}:${body}`;
  if (!self.crypto?.subtle) return raw;

  const digest = await self.crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(raw),
  );
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function getQueuedRequests() {
  const db = await openOfflineDb();
  const tx = db.transaction(OFFLINE_STORE, "readonly");
  const store = tx.objectStore(OFFLINE_STORE);
  const queued = await idbRequestToPromise(store.getAll());

  await new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

  db.close();
  return Array.isArray(queued) ? queued : [];
}

async function deleteQueuedRequest(id) {
  const db = await openOfflineDb();
  const tx = db.transaction(OFFLINE_STORE, "readwrite");
  tx.objectStore(OFFLINE_STORE).delete(id);

  await new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });

  db.close();
}

async function registerBackgroundSync() {
  if (!("registration" in self) || !("sync" in self.registration)) {
    return;
  }

  try {
    await self.registration.sync.register(SYNC_TAG);
  } catch (error) {
    console.warn("[SW] Background Sync registration failed:", error);
  }
}

async function replayQueuedMutations() {
  const queued = await getQueuedRequests();
  if (!queued.length) {
    return;
  }

  for (const item of queued) {
    try {
      const response = await fetch(item.url, {
        method: item.method,
        headers: item.headers,
        body: item.body,
      });

      if (response.ok) {
        await deleteQueuedRequest(item.id);
      }
    } catch {
      // Keep request in queue for retry on next sync.
      return;
    }
  }
}
