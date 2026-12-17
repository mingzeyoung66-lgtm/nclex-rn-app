/* ============================================================================
 * NCLEX-RN PWA Service Worker (GitHub Pages Subpath Safe)
 * - Strictly caches lightweight same-origin shell & static assets
 * - Smooth version upgrade via CACHE_PREFIX cleanup + skipWaiting/clients.claim
 * - NEVER intercepts cross-origin requests or API endpoints (Supabase-ready)
 * ============================================================================ */
"use strict";

const CACHE_PREFIX = "rn-pwa-";
const CACHE_NAME = "rn-pwa-v2";

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./index-liquid-glass.html",
  "./styles.css",
  "./liquid-glass.css",
  "./vendor/supabase.min.js",
  "./supabase-config.js",
  "./cloud-sync.js",
  "./app.js",
  "./liquid-glass.js",
  "./study-planner.js",
  "./manifest.json",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isApiOrDynamicBypass(url) {
  if (url.origin !== self.location.origin) return true;
  if (/\/(rest|auth|realtime|storage|functions)\/v\d+\//.test(url.pathname)) return true;
  if (/\/api\//.test(url.pathname)) return true;
  return false;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (_) {
    return;
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") return;
  if (isApiOrDynamicBypass(url)) return;

  // HTML navigations: Network-First so new deployments arrive cleanly, offline falls back to cache
  if (request.mode === "navigate" || /\.html?$/i.test(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const copy = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
            );
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request, { ignoreSearch: true });
          if (cached) return cached;
          return caches.match("./index.html");
        })
    );
    return;
  }

  // Same-origin static assets: Stale-While-Revalidate
  if (/\.(?:js|css|json|png|jpe?g|svg|webp|woff2?|ico)$/i.test(url.pathname)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        const networkPromise = fetch(request)
          .then((response) => {
            if (response && response.ok && response.type === "basic") {
              cache.put(request, response.clone());
            }
            return response;
          })
          .catch(() => null);

        if (cached) {
          event.waitUntil(networkPromise);
          return cached;
        }
        const netResp = await networkPromise;
        return netResp || Response.error();
      })
    );
  }
});
