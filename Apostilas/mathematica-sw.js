'use strict';
const PREFIX = "mathematica-pwa-";
const CACHE = PREFIX + '20261230-v1';
const APP = new URL("./Mathematica_Dark_Academia.html", self.location.href);
const CORE = ["./Mathematica_Dark_Academia.html","./mathematica.webmanifest","./pwa/mathematica/icon-192.png","./pwa/mathematica/icon-512.png"].map(path => new URL(path, self.location.href).href);
const EXTRA = ["./mathematica-1.js","./mathematica-2.js"].map(path => new URL(path, self.location.href).href);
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
