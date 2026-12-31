'use strict';
const PREFIX = "gcm-legislacao-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./GCM%20-%20Legisla%C3%A7%C3%B5es.html", self.location.href);
const CORE = ["./GCM%20-%20Legisla%C3%A7%C3%B5es.html","./gcm-legislacao.webmanifest","./pwa/gcm-legislacao/icon-192.png","./pwa/gcm-legislacao/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["../assets/course-data/1e4bb9d853bb3ec68610/001.js","../assets/course-data/1e4bb9d853bb3ec68610/002.js","../assets/course-data/1e4bb9d853bb3ec68610/003.js","../assets/course-data/1e4bb9d853bb3ec68610/004.js","../assets/course-data/1e4bb9d853bb3ec68610/005.js","../assets/course-data/1e4bb9d853bb3ec68610/006.js","../assets/course-data/1e4bb9d853bb3ec68610/007.js","../assets/course-data/1e4bb9d853bb3ec68610/008.js","../assets/course-data/1e4bb9d853bb3ec68610/009.js","../assets/course-data/1e4bb9d853bb3ec68610/010.js","../assets/course-data/1e4bb9d853bb3ec68610/011.js"].map(path => new URL(path, self.location.href).href);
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
