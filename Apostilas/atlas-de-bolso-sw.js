'use strict';
const PREFIX = "atlas-de-bolso-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./Atlas-de-Bolso.html", self.location.href);
const CORE = ["./Atlas-de-Bolso.html","./atlas-de-bolso.webmanifest","./atlas-de-bolso/atlas-192.png","./atlas-de-bolso/adaptive.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["atlas-de-bolso/dados-00.js","atlas-de-bolso/dados-01.js","atlas-de-bolso/dados-02.js","atlas-de-bolso/dados-03.js","atlas-de-bolso/dados-04.js","atlas-de-bolso/dados-05.js","atlas-de-bolso/dados-06.js","atlas-de-bolso/dados-07.js","atlas-de-bolso/dados-08.js"].map(path => new URL(path, self.location.href).href);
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
