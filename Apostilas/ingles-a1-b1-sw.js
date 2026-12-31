'use strict';
const PREFIX = "ingles-a1-b1-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./Ingl%C3%AAs%20para%20Exames%20A1%20B1.html", self.location.href);
const CORE = ["./Ingl%C3%AAs%20para%20Exames%20A1%20B1.html","./ingles-a1-b1.webmanifest","./pwa/ingles-a1-b1/icon-192.png","./pwa/ingles-a1-b1/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["../assets/course-data/d07c18496caba62f0dfb/001.js","../assets/course-data/d07c18496caba62f0dfb/002.js","../assets/course-data/d07c18496caba62f0dfb/003.js","../assets/course-data/d07c18496caba62f0dfb/004.js","../assets/course-data/d07c18496caba62f0dfb/005.js","../assets/course-data/d07c18496caba62f0dfb/006.js","../assets/course-data/d07c18496caba62f0dfb/007.js","../assets/course-data/d07c18496caba62f0dfb/008.js","../assets/course-data/d07c18496caba62f0dfb/009.js","../assets/course-data/d07c18496caba62f0dfb/010.js","../assets/course-data/d07c18496caba62f0dfb/011.js","../assets/course-data/d07c18496caba62f0dfb/012.js","../assets/course-data/d07c18496caba62f0dfb/013.js","../assets/course-data/d07c18496caba62f0dfb/014.js","../assets/course-data/d07c18496caba62f0dfb/015.js","../assets/course-data/d07c18496caba62f0dfb/016.js","../assets/course-data/d07c18496caba62f0dfb/017.js","../assets/course-data/d07c18496caba62f0dfb/018.js"].map(path => new URL(path, self.location.href).href);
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
