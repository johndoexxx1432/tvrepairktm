const SW_VERSION = "v2";
const APP_SHELL_CACHE = `app-shell-${SW_VERSION}`;
const API_CACHE = `api-cache-${SW_VERSION}`;
const IMAGE_CACHE = `image-cache-${SW_VERSION}`;
const META_CACHE = `runtime-meta-${SW_VERSION}`;

const APP_SHELL_URLS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
];

const API_MAX_ENTRIES = 100;
const API_MAX_AGE_SECONDS = 60 * 60 * 24; // 1 day
const IMAGE_MAX_ENTRIES = 200;
const IMAGE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

self.addEventListener("install", (event) => {
  event.waitUntil(precacheAppShell());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(cleanupOldCaches());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;

  if (request.method !== "GET") {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(handleNavigationRequest(request));
    return;
  }

  const url = new URL(request.url);

  if (isApiGetRequest(url, request)) {
    event.respondWith(handleApiRequest(request));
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

async function precacheAppShell() {
  const cache = await caches.open(APP_SHELL_CACHE);
  await cache.addAll(APP_SHELL_URLS);

  try {
    const response = await fetch("/index.html", { cache: "no-store" });
    const html = await response.text();
    const assetUrls = extractAssetUrlsFromHtml(html);

    if (assetUrls.length > 0) {
      await cache.addAll(assetUrls);
    }
  } catch (error) {
    console.warn("[SW] Could not precache dynamic build assets:", error);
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
  const expectedCaches = new Set([APP_SHELL_CACHE, API_CACHE, IMAGE_CACHE, META_CACHE]);
  const keys = await caches.keys();

  await Promise.all(
    keys.map((key) => {
      if (!expectedCaches.has(key)) {
        return caches.delete(key);
      }
      return Promise.resolve();
    })
  );
}

async function handleNavigationRequest(request) {
  try {
    const networkResponse = await fetch(request);

    if (networkResponse.ok) {
      const cache = await caches.open(APP_SHELL_CACHE);
      await cache.put("/index.html", networkResponse.clone());
    }

    return networkResponse;
  } catch (error) {
    const cache = await caches.open(APP_SHELL_CACHE);
    const cachedIndex = await cache.match("/index.html");

    if (cachedIndex) {
      return cachedIndex;
    }

    return new Response("Offline and no cached app shell available.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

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

async function handleApiRequest(request) {
  const cache = await caches.open(API_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then(async (networkResponse) => {
      if (shouldCacheApiResponse(networkResponse)) {
        await cache.put(request, networkResponse.clone());
        await writeMetadata(API_CACHE, request, Date.now());
        await trimCache(API_CACHE, API_MAX_ENTRIES, API_MAX_AGE_SECONDS);
      }
      return networkResponse;
    })
    .catch(() => undefined);

  if (cached) {
    eventWaitUntil(networkPromise);
    return cached;
  }

  const networkResponse = await networkPromise;
  if (networkResponse) {
    return networkResponse;
  }

  return new Response(
    JSON.stringify({ message: "Offline and no cached data available." }),
    {
      status: 503,
      headers: { "Content-Type": "application/json" },
    }
  );
}

async function handleImageRequest(request) {
  const cache = await caches.open(IMAGE_CACHE);
  const cached = await cache.match(request);

  if (cached) {
    eventWaitUntil(trimCache(IMAGE_CACHE, IMAGE_MAX_ENTRIES, IMAGE_MAX_AGE_SECONDS));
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
  } catch (error) {
    return new Response("Image unavailable offline.", {
      status: 503,
      headers: { "Content-Type": "text/plain" },
    });
  }
}

function isApiGetRequest(url, request) {
  return request.method === "GET" && url.pathname.startsWith("/api/");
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
    requests.map(async (request) => {
      const timestamp = await readMetadata(cacheName, request);
      return { request, timestamp: timestamp || 0 };
    })
  );

  const now = Date.now();
  const maxAgeMs = maxAgeSeconds * 1000;

  const expiredEntries = entries.filter((entry) => {
    if (!entry.timestamp) {
      return false;
    }
    return now - entry.timestamp > maxAgeMs;
  });

  for (const entry of expiredEntries) {
    await cache.delete(entry.request);
    await deleteMetadata(cacheName, entry.request);
  }

  const remainingEntries = entries
    .filter((entry) => !expiredEntries.some((expired) => expired.request.url === entry.request.url))
    .sort((a, b) => a.timestamp - b.timestamp);

  const excessCount = remainingEntries.length - maxEntries;
  if (excessCount > 0) {
    const staleEntries = remainingEntries.slice(0, excessCount);
    for (const entry of staleEntries) {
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
  const key = metaKey(cacheName, request);
  const payload = JSON.stringify({ timestamp });
  await metadataCache.put(key, new Response(payload, { headers: { "Content-Type": "application/json" } }));
}

async function readMetadata(cacheName, request) {
  const metadataCache = await caches.open(META_CACHE);
  const key = metaKey(cacheName, request);
  const response = await metadataCache.match(key);

  if (!response) {
    return undefined;
  }

  try {
    const json = await response.json();
    return typeof json.timestamp === "number" ? json.timestamp : undefined;
  } catch (error) {
    return undefined;
  }
}

async function deleteMetadata(cacheName, request) {
  const metadataCache = await caches.open(META_CACHE);
  const key = metaKey(cacheName, request);
  await metadataCache.delete(key);
}

function eventWaitUntil(promise) {
  if (!promise) {
    return;
  }

  promise.catch((error) => {
    console.warn("[SW] Background task failed:", error);
  });
}
