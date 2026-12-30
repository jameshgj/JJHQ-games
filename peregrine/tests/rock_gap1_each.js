// close past the leaning wedges at 720 m, between the splinters, on edge through the first narrow gap at 1,080 m and on into the canyon.  [metres along, metres across, height]
const G=__game,h=G.hero,T=__terrain,s=T.TS(),g=T.GATES[0],P=[[620,24,15],[720,26,14],[830,10,14],[930,g.x,18],[1100,g.x,18],[1190,T.canyonAt(1190).c+6,16],[1400,T.canyonAt(1400).c+4,15]];
let i=0;while(i<P.length-2&&s>P[i+1][0])i++;const a=P[i],b=P[i+1],u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u);
h.tx=a[1]+(b[1]-a[1])*e;if(Math.abs(h.roll)<60)h.ta=a[2]+(b[2]-a[2])*e;G.edge=s>g.s-88&&s<g.s+17?g.side:0;G.encI=99;G.fo.length=0;
return Math.round(s)%60<3?[Math.round(s),+h.x.toFixed(1),+h.a.toFixed(1),Math.round(h.roll),Object.values(G.parts).join(''),h.alive]:undefined;
