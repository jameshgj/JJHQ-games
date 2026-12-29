// drift into the left wall, pull away with the wing damaged, then clip it again and lose the wing
const G=__game,h=G.hero,T=__terrain,s=T.TS(),L=G.parts.L,q=T.canyonAt(s+40);
if(L!==window.__was){window.__was=L;window.__at=s;}
const wall=q.c-q.w,since=s-(window.__at||0);
h.tx=L===0?h.x-7:L===1?(since<150?wall+30:h.x-7):q.c;h.ta=32;G.firing=L===1;
return Math.round(s)%60<3?[Math.round(s),+h.x.toFixed(1),+h.a.toFixed(1),Math.round(h.roll),Object.values(G.parts).join(''),G.hull,h.alive]:undefined;
