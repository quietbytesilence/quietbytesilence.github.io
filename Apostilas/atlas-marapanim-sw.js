'use strict';
const CACHE_PREFIX = 'atlas-marapanim-pwa-';
const CACHE = CACHE_PREFIX + 'v1';
const APP = new URL('./Atlas-Marapanim-Matematica.html', self.location.href);
const ASSETS = [
  APP.href,
  new URL('./atlas-marapanim.webmanifest', self.location.href).href,
  ...['any', 'maskable'].flatMap(purpose =>
    [192, 512].map(size => new URL('./atlas-marapanim/icon-' + purpose + '-' + size + '.png', self.location.href).href))
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || request.mode !== 'navigate' ||
      url.origin !== APP.origin || url.pathname !== APP.pathname) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        try {
          const cache = await caches.open(CACHE);
          await cache.put(APP.href, response.clone());
        } catch (_) { /* Keep the online page usable if storage fails. */ }
      }
      return response;
    } catch (_) {
      const cache = await caches.open(CACHE);
      return (await cache.match(APP.href)) || Response.error();
    }
  })());
});
