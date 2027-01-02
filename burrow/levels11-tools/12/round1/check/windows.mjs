// how wide is each sensible place, in units and seconds, every 1 unit, jobs on a fresh gap/wall. Also does each ACCEPTED tap really open the place?
import {level,cells,P,JOBS,DT,clone,fresh,open,nOpen,give,step,settle,walker,finishWith} from './lib.mjs';
let s=fresh(); const sol=[['dig'],['tunnel'],['slant'],['tunnel'],['dig']];
for(let k=0;k<5;k++){ const p=P[k]; const acc={}; const rf={};
  const c=clone(s); 
  for(let f=0;f<60*45;f++){ step(c,DT); for(const b of c.lems) if(walker(b)&&b.y===p.y) for(const j of JOBS){ const x=Math.round(b.x), key=j+(b.dir>0?' R':' L'); acc[key]??={}; if(x in acc[key]) continue;
      const d=clone(c); const ok=give(d,d.lems[b.id],j); if(!ok){acc[key][x]=0;continue;} settle(d); acc[key][x]=nOpen(d)>k?1:-1; } }
  console.log('\n'+p.n);
  for(const key in acc){ const xs=Object.keys(acc[key]).map(Number).sort((a,b)=>a-b); let run=[],o=[]; const fl=()=>{if(run.length) o.push(`${run[0]}-${run.at(-1)}:${acc[key][run[0]]===1?'OPENS':acc[key][run[0]]===0?'refused':'TAKEN, NOT OPEN'}`);run=[];};
    for(const x of xs){ if(run.length&&acc[key][x]!==acc[key][run[0]]) fl(); run.push(x);} fl(); console.log(key,o.join('  ')); }
  // open it by the solution's job, at a middle place
  for(let f=0;f<3000&&nOpen(s)===k;f++){ step(s,DT); for(const b of s.lems) if(walker(b)&&b.y===p.y&&nOpen(s)===k){ if(p.t==='gap'&&!(b.dir>0?b.x>=p.a+2&&b.x<p.a+6:b.x<=p.b-2&&b.x>p.b-6)) continue; const d=clone(s); if(give(d,d.lems[b.id],sol[k][0])){ settle(d); if(nOpen(d)>k) s=d; } } }
  console.log('opened at',s.time.toFixed(1)); }
