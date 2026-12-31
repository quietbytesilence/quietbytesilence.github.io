'use strict';
const PREFIX = "ingles-b2-c2-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./Ingl%C3%AAs%20para%20Exames%20B2%20C2.html", self.location.href);
const CORE = ["./Ingl%C3%AAs%20para%20Exames%20B2%20C2.html","./ingles-b2-c2.webmanifest","./pwa/ingles-b2-c2/icon-192.png","./pwa/ingles-b2-c2/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["../assets/course-data/15c449827577730db592/001.js","../assets/course-data/15c449827577730db592/002.js","../assets/course-data/15c449827577730db592/003.js","../assets/course-data/15c449827577730db592/004.js","../assets/course-data/15c449827577730db592/005.js","../assets/course-data/15c449827577730db592/006.js","../assets/course-data/15c449827577730db592/007.js","../assets/course-data/15c449827577730db592/008.js","../assets/course-data/15c449827577730db592/009.js","../assets/course-data/15c449827577730db592/010.js","../assets/course-data/15c449827577730db592/011.js","../assets/course-data/15c449827577730db592/012.js","../assets/course-data/15c449827577730db592/013.js","../assets/course-data/15c449827577730db592/014.js","../assets/course-data/15c449827577730db592/015.js","../assets/course-data/15c449827577730db592/016.js","../assets/course-data/15c449827577730db592/017.js","../assets/course-data/15c449827577730db592/018.js","../assets/course-data/15c449827577730db592/019.js","../assets/course-data/15c449827577730db592/020.js","../assets/course-data/15c449827577730db592/021.js","../assets/course-data/15c449827577730db592/022.js","../assets/course-data/15c449827577730db592/023.js","../assets/course-data/15c449827577730db592/024.js","../assets/course-data/15c449827577730db592/025.js","../assets/course-data/15c449827577730db592/026.js","../assets/course-data/15c449827577730db592/027.js","../assets/course-data/15c449827577730db592/028.js","../assets/course-data/15c449827577730db592/029.js","../assets/course-data/15c449827577730db592/030.js","../assets/course-data/15c449827577730db592/031.js","../assets/course-data/15c449827577730db592/032.js","../assets/course-data/15c449827577730db592/033.js","../assets/course-data/15c449827577730db592/034.js","../assets/course-data/15c449827577730db592/035.js","../assets/course-data/15c449827577730db592/036.js","../assets/course-data/15c449827577730db592/037.js","../assets/course-data/15c449827577730db592/038.js","../assets/course-data/15c449827577730db592/039.js","../assets/course-data/15c449827577730db592/040.js","../assets/course-data/15c449827577730db592/041.js","../assets/course-data/15c449827577730db592/042.js","../assets/course-data/15c449827577730db592/043.js"].map(path => new URL(path, self.location.href).href);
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
