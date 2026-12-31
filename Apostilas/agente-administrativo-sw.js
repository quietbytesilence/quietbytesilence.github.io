'use strict';
const PREFIX = "agente-administrativo-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./Agente-Administrativo-IVIN-Curso-Completo.html", self.location.href);
const CORE = ["./Agente-Administrativo-IVIN-Curso-Completo.html","./agente-administrativo.webmanifest","./pwa/agente-administrativo/icon-192.png","./pwa/agente-administrativo/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["../assets/course-data/50f18e09087806403dc4/001.js","../assets/course-data/50f18e09087806403dc4/002.js","../assets/course-data/50f18e09087806403dc4/003.js","../assets/course-data/50f18e09087806403dc4/004.js","../assets/course-data/50f18e09087806403dc4/005.js","../assets/course-data/50f18e09087806403dc4/006.js","../assets/course-data/50f18e09087806403dc4/007.js","../assets/course-data/50f18e09087806403dc4/008.js","../assets/course-data/50f18e09087806403dc4/009.js","../assets/course-data/50f18e09087806403dc4/010.js","../assets/course-data/50f18e09087806403dc4/011.js","../assets/course-data/50f18e09087806403dc4/012.js","../assets/course-data/50f18e09087806403dc4/013.js","../assets/course-data/50f18e09087806403dc4/014.js","../assets/course-data/50f18e09087806403dc4/015.js","../assets/course-data/50f18e09087806403dc4/016.js","../assets/course-data/50f18e09087806403dc4/017.js","../assets/course-data/50f18e09087806403dc4/018.js","../assets/course-data/50f18e09087806403dc4/019.js","../assets/course-data/50f18e09087806403dc4/020.js","../assets/course-data/50f18e09087806403dc4/021.js","../assets/course-data/50f18e09087806403dc4/022.js","../assets/course-data/50f18e09087806403dc4/023.js","../assets/course-data/50f18e09087806403dc4/024.js","../assets/course-data/50f18e09087806403dc4/025.js","../assets/course-data/50f18e09087806403dc4/026.js","../assets/course-data/50f18e09087806403dc4/027.js","../assets/course-data/50f18e09087806403dc4/028.js","../assets/course-data/50f18e09087806403dc4/029.js"].map(path => new URL(path, self.location.href).href);
const ALLOWED = new Set([...CORE, ...EXTRA]);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE.map(url => new Request(url,{cache:'reload'})));
    // Limit concurrency for large offline study bundles.
    for (let i = 0; i < EXTRA.length; i += 3) {
      await Promise.allSettled(EXTRA.slice(i,i+3).map(url => cache.add(new Request(url,{cache:'reload'}))));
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
    if (!navigation) {
      const cached = await cache.match(key);
      if (cached) return cached;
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
