const G=window.__game,h=G.hero,e=G.en[0];
if(e){ if(e.lock&&window.__dodge===0){window.__dodge=1;h.tx=h.x+6;}
  if(e.kind==='run'&&window.__dodge===1){window.__dodge=2;window.__tRun=G.t;e.hp=11;e.fire=9;}
  if(window.__dodge===2&&G.t>window.__tRun+.38)h.tx=e.x; }
return e?[e.kind,e.st,e.lock||0,+e.x.toFixed(1),+(e.y-h.y).toFixed(0),+e.z.toFixed(0),+h.x.toFixed(1),G.shield]:['gone',G.shield];
