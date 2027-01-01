// Build 1 alone, no Guard: every lemming 0..3, every frame. To the end of top phase (no cut at 3 lost), count lost.
import {R,F} from './lib.mjs';import {start,cl,run,across} from './top.mjs';
import fs from 'node:fs';
const rows=[];let t0=Date.now(),n=0;const base=start();
while(base.time<12&&base.lost<3){for(const b of base.lems)if(b.alive&&b.state==='walk'){const s=cl(base),x=b.x,d=b.dir;
 if(!R.give(s,s.lems[b.id],'build'))continue;let end=0;n++;
 while(s.time<45&&!(s.spawned===10&&across(s)+s.lost===10)){R.step(s,F);if(!end&&s.lems[b.id].state!=='build')end=s.time;}
 rows.push({id:b.id,t:+base.time.toFixed(2),x:+x.toFixed(1),d,dur:+(end-base.time).toFixed(2),lost:s.lost,across:across(s)});}
 R.step(base,F);}
fs.writeFileSync('f0.json',JSON.stringify(rows));
console.log(n,'plays',Date.now()-t0,'ms');let p='';for(const r of rows.sort((a,b)=>a.id-b.id||a.t-b.t)){const k=[r.id,r.d,r.dur,r.lost,r.across].join();if(k!==p)console.log(JSON.stringify(r));p=k;}
