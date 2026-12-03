const CACHE_NAME = "davonium-shell-v14";
const SHELL = [
  "./",
  "./index.html",
  "./products.html",
  "./services.html",
  "./pricing.html",
  "./showcase.html",
  "./dvnm-pro.html",
  "./showcase/market/index.html",
  "./showcase/learn/index.html",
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
  "./offline.html",
  "./manifest.webmanifest",
  "./showcase/hospitality/index.html",
  "./faq.html",
  "./terms.html",
  "./privacy.html",
  "./referral-program.html",
  "./showcase/estate/index.html",
  "./docs/guides/business-profile-setup.html",
  "./docs/guides/social-media-graphics-and-content.html",
  "./docs/guides/digital-brand-assets.html",
  "./docs/guides/property-website-planning.html",
  "./docs/guides/digital-service-pricing.html",
  "./assets/css/brand.css",
  "./assets/css/corporate.css",
  "./assets/css/support-widget.css",
  "./assets/css/pwa.css",
  "./assets/js/backend-config.js",
  "./assets/js/corporate.js",
  "./assets/js/support-widget.js",
  "./assets/js/pwa-shell.js",
  "./assets/icons/davonium-app.svg",
  "./assets/qr/davonium-website.svg",
  "./assets/qr/hospitality-showcase.svg"
];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).then(response => {
      if (response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(async () => {
      const exact = await caches.match(request);
      if (exact) return exact;
      if (url.pathname.endsWith("/")) {
        const nestedIndex = await caches.match(new URL("index.html", request.url).href);
        if (nestedIndex) return nestedIndex;
      }
      return (await caches.match("./offline.html")) || Response.error();
    }));
    return;
  }
  if (url.pathname.includes("/functions/") || url.pathname.includes("/auth/")) return;
  event.respondWith(caches.match(request).then(cached => cached || fetch(request).then(response => {
    if (response.ok && response.type === "basic") {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
    }
    return response;
  })));
});
