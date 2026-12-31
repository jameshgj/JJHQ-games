// is there any way to bring TEN home with Builds only (no Guard)? Every first Build by any walker, every second Build by any walker.
// A run is dropped the moment anyone is lost.
import {R,level,make,clone,DT,give} from './l.mjs';
function* builds(s0,every,bin,maxT){const s=clone(s0),seen=new Set();let next=s.time;
  while(!s.over&&s.time<maxT&&!s.lost){if(s.time>=next){next+=every;for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;
      const k=b.id+','+b.dir+','+Math.floor(b.x/bin)+','+Math.round(b.y/8);if(seen.has(k))continue;seen.add(k);const c=clone(s);if(give(c,b.id,'build'))yield {c,at:[b.id,b.dir,Math.round(b.x),Math.round(b.y),+s.time.toFixed(1)]};}}R.step(s,DT);}}
const clean=(s)=>{while(!s.over&&!s.lost&&!s.stuck&&s.time<150)R.step(s,DT);return s.home===10;};
let n1=0,n2=0;const wins=[];
for(const a of builds(make(),0.4,8,30)){n1++;if(clean(clone(a.c))){wins.push([a.at]);continue;}
  for(const b of builds(a.c,0.6,8,a.c.time+25)){n2++;if(clean(b.c)){wins.push([a.at,b.at]);if(wins.length<6)console.log('TEN',JSON.stringify([a.at,b.at]));}}
  if(n1%25===0)console.log('first builds',n1,'pairs',n2,'ten-home wins',wins.length);}
console.log('DONE first builds',n1,'pairs',n2,'ten-home wins without a Guard',wins.length,JSON.stringify(wins.slice(0,8)));
