// 1: one Build, no Guard. Build to EVERY lemming at EVERY frame it can take it (while <3 lost), at several frame rates; played to the end by full.mjs.
// On top: at each frame of each play every walker with x<372 on the top floor is offered Dig and Tunnel (tried on a copy only if taken; "taken" is counted).
import {R,clone,fresh,cells} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const out={};
for(const fps of [30,60,20]){const F=1/fps,base=fresh();const h={},best=[];let n=0;
 while(base.time<25&&base.lost<3){for(const b of base.lems)if(b.alive&&b.state==='walk'){const s=clone(base);const x=b.x;if(!R.give(s,s.lems[b.id],'build'))continue;n++;
   const r=play(null,{state:s,frame:F,limit:200});h[b.id+':'+r.home]=(h[b.id+':'+r.home]||0)+1;if(r.home>=4)best.push([b.id,+x.toFixed(1),b.dir,+base.time.toFixed(3),r.home]);if(r.home>=8||!r.over&&r.lost<3)console.log('PASS/OPEN?',b.id,x,base.time,r.home,r.lost);}
  R.step(base,F);}
 out[fps]={n,h,best:best.length,first:best[0],last:best.at(-1)};console.log(fps,JSON.stringify(out[fps]));}
fs.writeFileSync('p1a.json',JSON.stringify(out));fs.writeFileSync('p1a.done','');
