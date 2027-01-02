// Two lemmings on the same ground. At each of the five places: a first worker is set to it, and while it is still walking
// there or working, every job is tried on every other walker. After any second tap that is taken: can the level still be
// finished with all ten home? (greedy search for the places left, with whatever jobs are left)
import fs from 'node:fs';
let src=fs.readFileSync(new URL('nodead.mjs',import.meta.url),'utf8');
src=src.slice(0,src.indexOf('const result={}'));
src+=`
const busyAny=(s)=>s.lems.some(busy);
const memo={};
function can(c,k){ const key=k+JSON.stringify(c.counts); if(!(key in memo)) memo[key]=finishFrom(c,k); return memo[key]; }
let total=0, taken=0; const fails=[];
for(const first of ['dig','slant']){
  let s=createGame(level,cells);
  for(let k=0;k<PLACES.length;k++){
    const p=PLACES[k], job=p.t==='wall'?'tunnel':first;
    if(!s.counts[job]) break;
    // first workers: taken from different walkers at different times
    const firsts=[]; const probe=clone(s); let lastT=-9;
    for(let f=0;f<30*60&&firsts.length<6;f++){ step(probe,1/30); if(f%9||probe.time-lastT<2.6) continue;
      for(const b of probe.lems){ if(!b.alive||b.state!=='walk'||b.aim) continue; const t=tryGive(probe,b.id,job,p);
        if(t.r==='opened'){ const c=clone(probe); give(c,c.lems[b.id],job); firsts.push({c,id:b.id,next:t.c}); lastT=probe.time; break; } } }
    let n=0, acc=0;
    for(const F of firsts){ const c=F.c; const seen=new Set();
      for(let f=0;f<30*40&&busy(c.lems[F.id]);f++){ if(f%5===0) for(const b of c.lems){ if(b.id===F.id||!b.alive||b.state!=='walk'||b.aim) continue;
            for(const j of ['dig','tunnel','slant']){ if(!c.counts[j]) continue; const key=j+Math.round(b.x/2)+','+b.dir+','+Math.round(c.lems[F.id].x/3)+','+Math.round(c.lems[F.id].y/3); if(seen.has(key)) continue; seen.add(key);
              const d=clone(c); if(!give(d,d.lems[b.id],j)) { n++; continue; } n++; acc++;
              for(let g=0;g<30*60&&busyAny(d);g++) step(d,1/30); for(let g=0;g<30;g++) step(d,1/30);
              let m=0; while(m<PLACES.length&&PLACES[m].open(d)) m++;
              if(!can(d,m)) fails.push({first,stage:p.n,second:j,x:Math.round(b.x),y:b.y,dir:b.dir,t:+c.time.toFixed(1),counts:JSON.stringify(d.counts),open:m}); } }
        step(c,1/30); } }
    total+=n; taken+=acc; console.log('first '+first+', at '+p.n+': first workers '+firsts.length+', second taps '+n+', taken '+acc+', cannot finish '+fails.filter(x=>x.first===first&&x.stage===p.n).length);
    s=firsts[0].next;
  }
}
console.log('second taps tried '+total+', taken '+taken+', cannot finish after: '+fails.length);
for(const f of fails.slice(0,12)) console.log(' ',JSON.stringify(f));
`;
fs.writeFileSync(new URL('double_run.mjs',import.meta.url),src);
await import('./double_run.mjs');
