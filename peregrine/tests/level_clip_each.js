__P.step();__P.step();const G=__game;G.firing=true;const T=__terrain,s=T.TS(),n=window.__n=(window.__n||0)+1;
return n%15===0?[+G.t.toFixed(1),Math.round(s),G.fo.map(e=>e.st+Math.round(e.s-s)).join(),G.kills,G.took,G.shield]:undefined;
