/* JJHQ Games service worker.
   HTML/navigation: network-first (fresh page whenever online, cache only
   as offline/slow fallback) - cache-first HTML left phones stuck on old
   versions because ?v= was ignored and the update toast never fired in
   in-app browsers. Assets: cache-first with background refresh.
   New workers skipWaiting + claim immediately so an update never waits
   for every tab/in-app browser to close. */
const CACHE='jjhq-games-v2026-12-27-413';
const CORE=['./','index.html','humbird/','christmas/','minecraft/','rawr/','real-dream/','brighton-seagull/','critter-rescue/','elf-bowling/','connect-four/','north-pole-battleships/','fingering-it/','in-your-face/','car-collector/','leaderboards/','updates.js','music.js','rtc.js','icon.svg','manifest.webmanifest','404.html'];
self.addEventListener('install',e=>{
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    await Promise.allSettled(CORE.map(async p=>{
      const r=await fetch(p,{cache:'no-store'});
      if(r.ok) await c.put(p,r);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil((async()=>{
    const ks=await caches.keys();
    await Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
function isHTML(req,u){
  return req.mode==='navigate' ||
    (req.headers.get('accept')||'').includes('text/html') ||
    u.pathname.endsWith('/') || u.pathname.endsWith('.html');
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(isHTML(e.request,u)){
    e.respondWith((async()=>{
      const c=await caches.open(CACHE);
      const cached=await c.match(e.request,{ignoreSearch:true});
      const net=fetch(e.request,{cache:'no-store'}).then(async r=>{
        if(r.ok){ try{ await c.put(e.request,r.clone()); }catch(_){} }
        return r;
      });
      if(!cached) return net;
      const slow=new Promise(res=>setTimeout(()=>res(null),3500));
      try{
        const r=await Promise.race([net,slow]);
        return r||cached;
      }catch(_){ return cached; }
    })());
    return;
  }
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(e.request);
    const net=fetch(e.request).then(async r=>{
      if(r.ok){ try{ await c.put(e.request,r.clone()); }catch(_){} }
      return r;
    }).catch(()=>hit);
    return hit||net;
  })());
});
self.addEventListener('message',e=>{
  const t=e.data&&(e.data.type||e.data);
  if(t==='SKIP_WAITING') self.skipWaiting();
});
