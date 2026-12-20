/* Davonium Technologies PWA service worker — resilient offline shell. */
const CACHE_NAME = "davonium-shell-v51";
const APP_SCOPE = self.registration.scope;
const assetUrl = path => new URL(path.replace(/^\.\//, ""), APP_SCOPE).href;

const CORE = [
  "./",
  "./index.html",
  "./offline.html",
  "./install.html",
  "./manifest.webmanifest",
  "./assets/css/brand.css",
  "./assets/css/corporate.css",
  "./assets/css/support-widget.css",
  "./assets/css/pwa.css",
  "./assets/css/visual-system.css",
  "./assets/css/company-motion.css",
  "./assets/css/brand-refinement.css",
  "./assets/js/corporate.js",
  "./assets/js/support-widget.js",
  "./assets/js/pwa-shell.js",
  "./assets/js/language.js",
  "./assets/icons/davonium-app.svg",
  "./assets/icons/davonium-d.svg",
  "./assets/icons/davonium-d-192.png",
  "./assets/icons/davonium-app-192.svg"
];

const OPTIONAL = [
  "./products.html",
  "./services.html",
  "./pricing.html",
  "./showcase.html",
  "./dvnm-pro.html",
  "./showcase/market/index.html",
  "./showcase/learn/index.html",
  "./showcase/hospitality/index.html",
  "./showcase/estate/index.html",
  "./knowledge.html",
  "./contact.html",
  "./docs/index.html",
  "./docs/guides/company-overview.html",
  "./docs/guides/getting-started.html",
  "./docs/guides/services-and-scope.html",
  "./docs/guides/product-status.html",
  "./docs/guides/security-privacy.html",
  "./docs/guides/website-quality-seo.html",
  "./docs/guides/support-and-contact.html",
  "./docs/guides/pwa-installation.html",
  "./docs/guides/hospitality-showcase.html",
  "./docs/guides/websites-and-accessibility.html",
  "./docs/guides/web-applications.html",
  "./docs/guides/mobile-applications.html",
  "./docs/guides/commerce-and-ordering.html",
  "./docs/guides/bookings-and-hospitality.html",
  "./docs/guides/seo-and-performance.html",
  "./docs/guides/project-handover-and-maintenance.html",
  "./faq.html",
  "./terms.html",
  "./privacy.html",
  "./referral-program.html",
  "./partnerships.html",
  "./disclosures.html",
  "./product-status.html",
  "./pricing-disclosures.html",
  "./accessibility.html",
  "./security.html",
  "./cookie-policy.html",
  "./docs/guides/business-profile-setup.html",
  "./docs/guides/social-media-graphics-and-content.html",
  "./docs/guides/digital-brand-assets.html",
  "./docs/guides/property-website-planning.html",
  "./docs/guides/digital-service-pricing.html",
  "./docs/guides/company-overview.html",
  "./docs/guides/business-profile-setup.html",
  "./docs/guides/social-media-graphics-and-content.html",
  "./docs/guides/digital-brand-assets.html",
  "./docs/guides/property-website-planning.html",
  "./docs/guides/hospitality-showcase.html",
  "./assets/qr/davonium-website.svg",
  "./assets/qr/hospitality-showcase.svg"
];

async function cacheOne(cache, path) {
  const url = assetUrl(path);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);
  try {
    const response = await fetch(url, { cache: "reload", credentials: "same-origin", signal: controller.signal });
    if (!response.ok || (response.type !== "basic" && response.type !== "default")) return false;
    await cache.put(url, response.clone());
    return true;
  } catch (_) {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

async function cacheBatch(cache, paths, concurrency = 4) {
  let next = 0;
  const workers = Array.from({ length: Math.min(concurrency, paths.length) }, async () => {
    while (next < paths.length) {
      const path = paths[next++];
      await cacheOne(cache, path);
    }
  });
  await Promise.all(workers);
}

async function offlineFallback(cache) {
  return (await cache.match(assetUrl("./offline.html"))) ||
    new Response("Davonium is offline. Reconnect and try again.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // Cache each file independently: one unavailable optional resource must not
    // prevent the service worker from installing for everyone.
    await cacheBatch(cache, CORE, 8);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("davonium-shell-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

// Warm optional pages after activation, never during installation.
self.addEventListener("message", event => {
  if (!event.data || event.data.type !== "DVNM_PREFETCH_PUBLIC_PAGES") return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cacheBatch(cache, OPTIONAL, 6);
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith(new URL(APP_SCOPE).pathname)) return;
  if (url.pathname.includes("/functions/") || url.pathname.includes("/auth/")) return;

  // Normalize legacy homepage links before cache lookup so the address bar stays clean.
  if (url.pathname === "/index.html" || url.pathname === "/index") {
    event.respondWith(Response.redirect(new URL("/", url.origin).href, 301));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      // Network-first without an artificial deadline: a slow connection must not
      // turn a valid public HTML page into a failed navigation.
      try {
        const response = await fetch(request, { cache: "no-store" });
        if (response.ok && (response.type === "basic" || response.type === "default")) {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch (_) {
        const cached = await cache.match(request, { ignoreSearch: true });
        if (cached) return cached;

        if (url.pathname.endsWith("/")) {
          const nestedIndex = await cache.match(new URL("index.html", url.href).href);
          if (nestedIndex) return nestedIndex;
        } else if (!/\\.[a-z0-9]{1,8}$/i.test(url.pathname)) {
          const extensionless = await cache.match(url.pathname + ".html");
          if (extensionless) return extensionless;
        }

        return offlineFallback(cache);
      }
    })());
    return;
  }

  // Static assets use stale-while-revalidate: render a cached file immediately,
  // then refresh it in the background so repeat visits stay fast and assets stay current.
  if (/\.(?:css|js|svg|png|jpe?g|webp|ico|woff2?)$/i.test(url.pathname)) {
    const cachePromise = caches.open(CACHE_NAME);
    const refreshPromise = cachePromise.then(async cache => {
      const response = await fetch(request, { cache: "no-store" });
      if (response.ok && (response.type === "basic" || response.type === "default")) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    });
    event.waitUntil(refreshPromise.then(() => {}).catch(() => {}));
    event.respondWith((async () => {
      const cache = await cachePromise;
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try { return await refreshPromise; }
      catch (_) { return new Response("", { status: 503, headers: { "Cache-Control": "no-store", "X-Davonium-Offline": "1" } }); }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && (response.type === "basic" || response.type === "default")) {
        await cache.put(request, response.clone()).catch(() => {});
      }
      return response;
    } catch (_) {
      return new Response("", {
        status: 503,
        headers: { "Cache-Control": "no-store", "X-Davonium-Offline": "1" }
      });
    }
  })());
});
