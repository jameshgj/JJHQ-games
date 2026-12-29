// a scripted pilot in the big canyon: weave past the first pillar, over the top of the second, down, and on its side through the second narrow gap
const G=__game,h=G.hero,T=__terrain,s=T.TS(),g=T.GATES[1].x;
const P=[[2116,-6,20],[2200,-14,18],[2290,28,26],[2345,28,50],[2425,28,52],[2520,g-6,28],[2580,g,21],[2670,g,21],[2760,g-34,30],[2860,-6,22],[2960,g-60,24]];
let i=0;while(i<P.length-2&&s>P[i+1][0])i++;const a=P[i],b=P[i+1],u=Math.max(0,Math.min(1,(s-a[0])/(b[0]-a[0]))),e=u*u*(3-2*u);
h.tx=a[1]+(b[1]-a[1])*e;if(Math.abs(h.roll)<60)h.ta=a[2]+(b[2]-a[2])*e;G.edge=s>2550&&s<2657?1:0;G.firing=s<2200||s>2690;
return Math.round(s)%60<3?[Math.round(s),+h.x.toFixed(1),+h.a.toFixed(1),Math.round(h.roll),Object.values(G.parts).join(''),h.alive]:undefined;
