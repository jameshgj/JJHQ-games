// every lost Build row of the sweep: is there a second Build (any walker, any time) that passes, with the Guard given as in the demo?
import fs from 'node:fs';import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
const rows=JSON.parse(fs.readFileSync('../hold-the-line_after.json')).filter(r=>r.tap==='build'&&r.cls==='lost');
const guard=(s)=>{if(s.counts.guard<2)return;const b=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir<0&&onFloor(b)&&b.x<=180&&b.x>140);if(b)R.give(s,b,'guard');};
const out=[];for(const r of rows){const s=make();let first=false;
 while(s.time<60&&!first){const c=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir===r.dir&&Math.abs(b.x-r.x)<1.5&&s.time>=r.t-0.3);if(c&&R.give(s,c,'build'))first=true;else R.step(s,DT);}
 let best=0,n=0,w=0;const seen=new Set();while(first&&!s.over&&s.time<30){guard(s);for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;const k=b.id+','+b.dir+','+Math.floor(b.x/8);if(seen.has(k))continue;seen.add(k);
   const c=clone(s);if(!give(c,b.id,'build'))continue;const t=c.time;while(c.counts.guard===2&&!c.over&&c.time<t+30){guard(c);R.step(c,DT);}end(c,160);n++;if(c.home>=8)w++;best=Math.max(best,c.home);}R.step(s,DT);}
 out.push(`x${r.x}:${first?w+'/'+n+' best '+best:'not replayed'}`);}
console.log(rows.length,'lost Build rows; second Builds that pass:',out.join('  '));
