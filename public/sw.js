const CACHE_NAME = "aiml-atlas-assets-v3";
const STATIC_PRECACHE = ["/models/robot-expressive.glb", "/hdr/lobby.hdr"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_PRECACHE).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  // NEVER intercept HTML navigations, Vite HMR modules, JS chunks, or CSS bundles.
  // This prevents stale HTML or mismatched lazy JS chunks from causing partial loads.
  if (request.mode === "navigate") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (
    url.pathname.startsWith("/src/") ||
    url.pathname.startsWith("/@") ||
    url.pathname.startsWith("/node_modules/") ||
    /\.(html|js|mjs|jsx|ts|tsx|css)$/i.test(url.pathname)
  ) {
    return;
  }

  const isLocalLearningAsset = url.pathname.startsWith("/learning-assets/");
  const isStaticMedia = /\.(glb|gltf|hdr|png|jpe?g|webp|avif|svg|gif|woff2?)$/i.test(url.pathname);
  if (!isLocalLearningAsset && !isStaticMedia) return;

  // Stale-while-revalidate for verified 200 static media & educational assets only
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      const networkPromise = fetch(request)
        .then((res) => {
          if (res && res.status === 200 && res.type === "basic") {
            cache.put(request, res.clone());
          }
          return res;
        })
        .catch(() => cached || Response.error());

      return cached || networkPromise;
    })
  );
});
