'use strict';
const PREFIX = "aee-altas-habilidades-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./AEE%20para%20Defici%C3%AAncia%20Intelectual,%20Altas%20Habilidades%20e%20Superdota%C3%A7%C3%A3o.html", self.location.href);
const CORE = ["./AEE%20para%20Defici%C3%AAncia%20Intelectual,%20Altas%20Habilidades%20e%20Superdota%C3%A7%C3%A3o.html","./aee-altas-habilidades.webmanifest","./pwa/aee-altas-habilidades/icon-192.png","./pwa/aee-altas-habilidades/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["../assets/course-data/65923840357fb531ea91/001.js","../assets/course-data/65923840357fb531ea91/002.js","../assets/course-data/65923840357fb531ea91/003.js"].map(path => new URL(path, self.location.href).href);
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
