// a scripted pilot in the big canyon: close past two fallen blocks, along the foot of the right wall, on edge through the second narrow gap, and on past a pile.  [metres along, metres off the canyon's middle, height]
const G=__game,h=G.hero,T=__terrain,s=T.TS();
const P=[[2116,-4,20],[2200,0,16],[2275,0,15],[2345,16,16],[2410,16,16],[2475,36,24],[2535,34,23],[2590,14,20],[2665,14,20],[2740,2,16],[2850,14,15],[2925,16,16],[3000,10,20]];
let i=0;while(i<P.length-2&&s>P[i+1][0])i++;const a=P[i],b=P[i+1],u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u);
h.tx=T.canyonAt(s+8).c+a[1]+(b[1]-a[1])*e;if(s>2560&&s<2665)h.tx=T.GATES[1].x;if(Math.abs(h.roll)<60)h.ta=a[2]+(b[2]-a[2])*e;G.edge=s>2552&&s<2657?1:0;G.firing=s>2175&&s<2215;
return Math.round(s)%60<3?[Math.round(s),+h.x.toFixed(1),+h.a.toFixed(1),Math.round(h.roll),Object.values(G.parts).join(''),h.alive]:undefined;
