const C='jlpt-v3';
const ASSETS=['./','index.html','manifest.json','assets/japango-icon.svg','assets/apple-touch-icon.png','assets/japango-192.png','assets/japango-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(C).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith('jlpt-')&&k!==C).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});

// Network-first for same-origin GET requests; use the saved copy offline.
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request).then(r=>{
    if(r.ok){
      const copy=r.clone();
      caches.open(C).then(c=>c.put(e.request,copy));
    }
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true})));
});
