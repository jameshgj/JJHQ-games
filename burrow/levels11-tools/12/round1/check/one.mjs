// 3a. every single stray job, every 3 units, each stage, each of the 6 dealings of Slant; A: nobody at work; B: while the right worker walks/works.
import fs from 'node:fs';
import {level,P,JOBS,DT,clone,fresh,nOpen,give,step,settle,walker,busy,canFinish} from './lib.mjs';
const deals=[[1],[2],[3],[1,2],[1,3],[2,3]]; let T=0,fails=[],tried=0,taken=0,strays=0,lost=0; const spentRows={};
const jobAt=(d,k)=>P[k].t==='wall'?'tunnel':d.includes(k/2+1)?'slant':'dig';
function probe(c,k,d,mode,secs,stop){ const seen=new Set();
  for(let f=0;f<secs*30&&!(stop&&stop(c));f++){ if(f%3===0) for(const b of c.lems) if(walker(b)) for(const j of JOBS){ if(!c.counts[j]) continue;
      const w=c.lems.filter(busy).map(o=>o.state+Math.round(o.x/3)+','+Math.round(o.y/3)).join('|'); const key=[j,b.y,Math.round(b.x/3),b.dir,w].join(); if(seen.has(key)) continue; seen.add(key); tried++;
      const e=clone(c); if(!give(e,e.lems[b.id],j)) continue; taken++; const before=e.counts;
      settle(e); const n=nOpen(e); const spent=JOBS.reduce((a,q)=>a+level.jobs[q]-e.counts[q],0); const waste=spent-n;
      if(waste<=0) continue; strays++; const r=canFinish(e); lost+=e.lost+(r.lost||0);
      const rk=`${mode} gave ${j} at ${P.filter(p=>Math.abs(p.y-b.y)<9).map(p=>p.n).join('/')} while next is ${P[k].n}`; spentRows[rk]??={n:0,x:[999,0],waste:0}; const q=spentRows[rk]; q.n++; q.x[0]=Math.min(q.x[0],Math.round(b.x)); q.x[1]=Math.max(q.x[1],Math.round(b.x)); q.waste=Math.max(q.waste,waste);
      if(!r.ok) fails.push({d:d.join(''),mode,k:P[k].n,j,x:Math.round(b.x),y:b.y,dir:b.dir,waste,counts:e.counts,why:r.why,home:r.home}); }
    step(c,DT); } }
for(const d of deals){ let s=fresh();
  for(let k=0;k<=5;k++){
    probe(clone(s),k<5?k:4,d,'A',60);
    if(k===5) break; const p=P[k],j=jobAt(d,k);
    // right workers, six of them, spread in time
    const c=clone(s); let last=-9,got=[]; 
    for(let f=0;f<80*30&&got.length<6;f++){ step(c,DT); if(c.time-last<2.3) continue; for(const b of c.lems) if(walker(b)&&b.y===p.y){ const e=clone(c); if(!give(e,e.lems[b.id],j)) continue; const g=clone(e); settle(g); if(nOpen(g)<=k) continue; got.push({e,g}); last=c.time; break; } }
    for(const {e} of got) probe(clone(e),k,d,'B',60,(c)=>!c.lems.some(busy));
    s=got[0].g;
  }
  console.log('dealing',d.join(''),'tried',tried,'taken',taken,'strays that waste a job',strays,'cannot finish',fails.length,'lost',lost);
}
for(const k in spentRows) console.log(k,JSON.stringify(spentRows[k]));
for(const f of fails) console.log('FAIL',JSON.stringify(f));
