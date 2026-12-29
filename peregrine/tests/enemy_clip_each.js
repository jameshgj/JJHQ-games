// the pilot: the autopilot, except that a warning gets a real break, hard to the side with more clear room
{const G=__game,h=G.hero,T=__terrain,s=T.TS(),e=G.fo.find(e=>e.warn);
if(e){ const room=d=>{for(let o=0;o<70;o+=3)for(let y=0;y<=130;y+=10)if(T.floorH(h.x+d*(o+8),s+y)>h.z-5)return o;return 70;};if(e.sd==null){e.sd=room(1)>room(-1)?1:-1;}
  G.auto=false;G.firing=false;const r=room(e.sd);h.tx=h.x+e.sd*Math.min(20,Math.max(-6,r-6));window.__brk=G.t; }
else if(G.t-(window.__brk||-9)>.35){ const j=G.fo.find(e=>e.st==='jink'&&(G.shotOne?0:1)),y=j&&j.s-s;G.auto=true;if(G.kills)G.shotOne=1;                                             // one of them it goes after
  if(j){ const want=j.x+j.v[0]*.25-h.vx*.007*y;let ok=1;for(const o of [-12,-6,0,6,12])for(let d=0;d<=190;d+=10)if(T.floorH(want+o,s+d)>h.z-6)ok=0;if(ok){G.auto=false;G.edge=0;G.firing=true;h.tx=want;h.ta=h.a+j.z-h.z-h.va*.0157*y*.6;} } }}
// prints every change of move: which scout, what it now does, how far ahead (+) or behind (-)
const G=__game,o=[];for(const e of G.fo){const k=e.kind+e.slot;if(__st[k]!==e.st||(e.fired&&!__st[k+'f'])){if(e.fired)__st[k+'f']=1;__st[k]=e.st;o.push(k+' '+(e.st==='gun'&&e.fired?'fires':e.st)+' '+Math.round(e.s-__terrain.TS()));}}
if(__st.kills!==G.kills){__st.kills=G.kills;o.push('kills '+G.kills);}return o.length?o.join(', '):undefined;
