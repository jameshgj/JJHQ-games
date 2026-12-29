// weave for 3 s, one slow full roll (2.4 s), then onto the side and hold
const G=window.__game,h=G.hero,t=G.t-window.__t0,e=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);},T=window.__terrain,s=T.TS()+h.y;
let lo=-14,hi=14;for(let x=0;x<14;x+=.5)if(Math.max(T.trkH(x,s),T.trkH(x,s+14),T.trkH(x,s+28))>8){hi=x;break;}for(let x=0;x>-14;x-=.5)if(Math.max(T.trkH(x,s),T.trkH(x,s+14),T.trkH(x,s+28))>8){lo=x;break;}
const mid=Math.max(-8,Math.min(8,(lo+hi)/2)),amp=Math.min(5.5,Math.max(1,(hi-lo)/2-6)),w=1-e((t-2.9)/.5);
h.tx=mid+amp*w*Math.sin(t*2.6);h.ty=4*Math.sin(t*1.1);G.firing=t<2.6&&t>.6;G.inv=Math.max(G.inv,0);
if(t>2.5){G.en.length=0;G.es.length=0;G.ch.length=0;}                                     // an empty canyon for the roll, so the ship is what you watch
h.pose=t>3.1;if(h.pose){h.roll=t<5.9?h.bank*1.15*(1-e((t-3.1)/.4))+360*e((t-3.3)/2.4):90*e((t-5.9)/.5)-90*e((t-7.8)/.4);h.pitch=2*Math.sin(t*2);h.yaw=0;}
return Math.abs(t*2%1)<.07?[+t.toFixed(1),+h.x.toFixed(1),lo,hi,Math.round(h.roll),G.shield,h.alive]:undefined;
