"use strict";
const PREFIX="cuidar-gestacao-avulsos-shell-";
const CACHE=PREFIX+"0.6.0-r2";
const BASE=new URL(self.registration.scope);
const FILES=[
  "index.html",
  "biblioteca.html",
  "percursos.html",
  "recursos.html",
  "multimidia.html",
  "folhetos.html",
  "styles.css",
  "biblioteca.css",
  "percursos.css",
  "recursos.css",
  "multimidia.css",
  "db.js",
  "percursos.js",
  "recursos.js",
  "multimidia.js",
  "infografico-testagem.svg",
  "infografico-tratamento.svg",
  "infografico-apoio.svg",
  "pwa.js",
  "pwa.css",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "offline.html"
];
const KNOWN=new Set(FILES.map(p=>new URL(p,BASE).href));
const HOME=new URL("index.html",BASE).href;
const OFFLINE=new URL("offline.html",BASE).href;
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    try{await cache.addAll(FILES.map(p=>new Request(new URL(p,BASE),{cache:"reload",redirect:"error"})));}
    catch(error){await caches.delete(CACHE);throw error;}
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener("message",event=>{
  if(event.data?.type==="ACTIVATE_UPDATE"&&event.source?.url?.startsWith(BASE.href))event.waitUntil(self.skipWaiting());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET"||request.headers.has("range"))return;
  const url=new URL(request.url);
  if(url.origin!==BASE.origin||!url.pathname.startsWith(BASE.pathname))return;
  const canonical=new URL(url.pathname,url.origin).href;
  const key=canonical===BASE.href?HOME:canonical;
  if(request.mode==="navigate"){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      if(KNOWN.has(key)&&key.endsWith(".html")){
        const hit=await cache.match(key);if(hit)return hit;
      }
      try{return await fetch(request);}catch(error){
        if(key!==OFFLINE && await cache.match(OFFLINE))return Response.redirect(OFFLINE,302);
        return new Response("Sem conexão. Abra novamente quando estiver online.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
      }
    })());
    return;
  }
  if(!KNOWN.has(key)||url.search)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    return await cache.match(key)||fetch(request);
  })());
});