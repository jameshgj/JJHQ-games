// Fly the whole level with a thumb of thumb_pilot.js and count, encounter by encounter, what decides whether it can be aimed at all.  __aimTable({seed,casual,noaim,guns}) returns one flight.
// front: seconds a scout is ahead of the ship, within 450 m and 40 degrees of the nose; zone: seconds inside the aiming zone (its size is written here, so the same yardstick can be laid on an older build); locked: seconds the ship's computer held one.
// Every second is counted once for each scout, so two in front for one second make two.
window.__ZONE=[12,-8,18];
window.__aimTable=o=>{ const G=__game,h=G.hero,T=__terrain,D=57.2958,Z=window.__ZONE;__fly(0,false,o.seed*37);if(o.guns)G.guns=o.guns;const P=__pilot(o.seed*101,{casual:!!o.casual,noaim:!!o.noaim,far:420}),en={},dmg=[],row=k=>en[k]||(en[k]={front:0,zone:0,behind:0,locked:0,bolts:0,hits:0,down:0,took:0,n:0}),ids=new Set();let last='buzz',wing=0,was='',rear=0,gate=[];
  for(let i=0;i<90*60&&G.mode==='play';i++){ if(h.alive)P.step();if(!o.lift)G.firing=true;const f0=G.fo.slice(),fd=G.fired,ld=G.landed,tk=G.took||0;__simSkip(1/60);
    const s=T.TS();let fr=0,bh=0;
    for(const e of G.fo){ if(!ids.has(e)){ids.add(e);row(e.kind).n++;last=e.kind;}const r=row(e.kind),dx=e.x-h.x,y=e.s-s,dz=e.z-h.z,d=Math.hypot(dx,y,dz);if(y>12&&d<450){const az=Math.atan2(dx,y)*D-h.yaw,el=Math.atan2(dz,Math.hypot(dx,y))*D-h.pitch;if(Math.hypot(az,el)<40){r.front+=1/60;fr=1;}if(Math.abs(az)<Z[0]&&el>Z[1]&&el<Z[2])r.zone+=1/60;}else if(y<-12){r.behind+=1/60;bh=1;}if(G.lk&&G.lk.on&&G.lk.e===e)r.locked+=1/60;}
    if(bh&&!fr)rear+=1/60;const r=row(last);r.bolts+=G.fired-fd;r.hits+=G.landed-ld;r.took+=(G.took||0)-tk;for(const e of f0)if(!G.fo.includes(e)&&e.hp<=0)row(e.kind).down++;
    const st=G.parts.L+''+G.parts.R+G.parts.E+G.hull;if(st!==was){if(was){if(G.parts.L+''+G.parts.R!==was.slice(0,2))wing++;dmg.push(Math.round(s)+' m '+st+' '+(G.dmg?G.dmg.why:''));}was=st;} }
  return {finished:h.alive&&G.mode==='end',at:Math.round(T.TS()),scouts:G.kills,took:G.took||0,wingHits:wing,hull:G.hull,why:h.alive?'':G.why,onlyBehind:+rear.toFixed(1),fired:G.fired,landed:G.landed,en,dmg}; };
