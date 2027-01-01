'use strict';
const PREFIX = "atlas-biocomputacao-pwa-";
const CACHE = PREFIX + '20270101-v2';
const APP = new URL("./Atlas-Biocomputacao-Imersiva.html", self.location.href);
const CORE = ["./Atlas-Biocomputacao-Imersiva.html","./atlas-biocomputacao.webmanifest","./pwa/atlas-biocomputacao/icon-192.png","./pwa/atlas-biocomputacao/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["./atlas-v1/math.js","./atlas-v1/biocomputacao-1.json","./atlas-v1/biocomputacao-2.json","./atlas-v1/biocomputacao-3.json","./atlas-v1/biocomputacao-4.json","./atlas-v1/biocomputacao-5.json","./atlas-v1/biocomputacao-6.json","./atlas-v1/biocomputacao-7.json","./atlas-v1/biocomputacao-8.json","./atlas-v1/biocomputacao-9.json","./atlas-v1/biocomputacao-10.json","./atlas-v1/biocomputacao-11.json","./atlas-v1/biocomputacao-12.json","./atlas-v1/biocomputacao-13.json","./atlas-v1/biocomputacao-14.json","./atlas-v1/biocomputacao-15.json","./atlas-v1/biocomputacao-16.json","./atlas-v1/biocomputacao-17.json","./atlas-v1/biocomputacao-18.json","./atlas-v1/biocomputacao-19.json","./atlas-v1/biocomputacao-20.json","./atlas-v1/biocomputacao-21.json","./atlas-v1/biocomputacao-22.json","./atlas-v1/biocomputacao-23.json","./atlas-v1/biocomputacao-24.json","./atlas-v1/biocomputacao-25.json","./atlas-v1/biocomputacao-26.json","./atlas-v1/biocomputacao-27.json","./atlas-v1/biocomputacao-28.json","./atlas-v1/biocomputacao-29.json","./atlas-v1/biocomputacao-30.json","./atlas-v1/biocomputacao-31.json","./atlas-v1/biocomputacao-32.json","./atlas-v1/biocomputacao-33.json","./atlas-v1/biocomputacao-34.json","./atlas-v1/biocomputacao-35.json","./atlas-v1/biocomputacao-36.json","./atlas-v1/biocomputacao-37.json","./atlas-v1/biocomputacao-38.json","./atlas-v1/biocomputacao-39.json","./atlas-v1/biocomputacao-40.json","./atlas-v1/biocomputacao-41.json","./atlas-v1/biocomputacao-42.json","./atlas-v1/biocomputacao-43.json","./atlas-v1/biocomputacao-44.json","./atlas-v1/biocomputacao-45.json","./atlas-v1/biocomputacao-46.json","./atlas-v1/biocomputacao-47.json","./atlas-v1/biocomputacao-48.json","./atlas-v1/biocomputacao-49.json","./atlas-v1/biocomputacao-50.json","./atlas-v1/biocomputacao-51.json","./atlas-v1/biocomputacao-52.json","./atlas-v1/biocomputacao-53.json","./atlas-v1/biocomputacao-54.json","./atlas-v1/biocomputacao-55.json","./atlas-v1/biocomputacao-56.json","./atlas-v1/biocomputacao-57.json","./atlas-v1/biocomputacao-58.json","./atlas-v1/biocomputacao-59.json","./atlas-v1/biocomputacao-60.json","./atlas-v1/biocomputacao-61.json","./atlas-v1/biocomputacao-62.json","./atlas-v1/biocomputacao-63.json","./atlas-v1/biocomputacao-64.json"].map(path => new URL(path, self.location.href).href);
const ALLOWED = new Set([...CORE, ...EXTRA]);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url,{cache:'reload'})));
    // Limit concurrency for large offline study bundles.
    for (let i = 0; i < EXTRA.length; i += 3) {
      await Promise.allSettled(EXTRA.slice(i,i+3).map(url => cache.add(new Request(url,{cache:'force-cache',priority:'low'}))));
    }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== APP.origin) return;
  const navigation = req.mode === 'navigate' && url.pathname === APP.pathname;
  if (!navigation && !ALLOWED.has(url.href)) return;
  const key = navigation ? APP.href : url.href;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (!navigation || !url.search) {
      const cached = await cache.match(key);
      if (cached) {
        if(navigation) event.waitUntil(fetch(req).then(res=>res.ok && cache.put(key,res)).catch(()=>{}));
        return cached;
      }
    }
    try {
      const res = await fetch(req);
      if (res.ok && (!navigation || res.headers.get('content-type')?.includes('text/html'))) {
        try { await cache.put(key,res.clone()); } catch (_) {}
      }
      return res;
    } catch (_) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
