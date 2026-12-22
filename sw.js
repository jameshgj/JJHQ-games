const CACHE='jjhq-games-v2026-12-22-10';
const CORE=['./','index.html','humbird/','christmas/','minecraft/','rawr/','real-dream/','og.svg','icon.svg','manifest.webmanifest','404.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r}).catch(()=>hit);
    return hit||net;
  }));
});
self.addEventListener('message',e=>{const t=e.data&&(e.data.type||e.data);if(t==='SKIP_WAITING')self.skipWaiting()});
