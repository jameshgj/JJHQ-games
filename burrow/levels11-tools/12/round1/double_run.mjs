// No dead end: the five soft places open in one order; Dig/Slant may be dealt to the three snow lids any way round.
// For each dealing (which lid gets the slant) and each stage, sample the game every 0.2 s for 70 s; for every walker and
// every job still in hand, give it on a copy and see what becomes of it:
//   refused | opened (the next place gives way) | back (given back) | WASTED (spent, next place still shut)
import fs from 'node:fs';
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const dir='/home/claude/work/critter/levels/blue-ice/';
const level=JSON.parse(fs.readFileSync(dir+'level.json')); const cells=new Uint8Array(fs.readFileSync(dir+'mask.bin'));
const W=level.size.w;
const solid=(s,x,y)=>s.grid.solid[y*W+x];
const lidOpen=(x0,y)=>(s)=>{ for(let x=x0;x<x0+32;x++){let a=true; for(let j=y;j<y+10;j++) if(solid(s,x,j)){a=false;break;} if(a) return true;} return false; };
const wallOpen=(x0,y)=>(s)=>{ for(let x=x0;x<x0+32;x++) for(let j=y-18;j<y;j++) if(solid(s,x,j)) return false; return true; };
const PLACES=[{n:'lid1',t:'lid',open:lidOpen(366,300)},{n:'wall1',t:'wall',open:wallOpen(250,430)},{n:'lid2',t:'lid',open:lidOpen(150,430)},
  {n:'wall2',t:'wall',open:wallOpen(262,560)},{n:'lid3',t:'lid',open:lidOpen(352,560)}];
const SKIP=new Set(['level','emit','random']);
function clone(s){ const n=createGame(level,cells); for(const k of Object.keys(s)) if(!SKIP.has(k)) n[k]=structuredClone(s[k]); return n; }
const busy=(b)=>b.alive&&(b.aim||['dig','tunnel','slant'].includes(b.state));
// what the solver-player does to open place p: first walker for whom the tap is taken and really opens it
function tryGive(s,id,job,p){
  const c=clone(s); const b=c.lems[id]; const n0=c.counts[job];
  if(!give(c,b,job)) return {r:'refused', code:c.refusal.code};
  for(let f=0;f<30*40;f++){ step(c,1/30); if(!busy(c.lems[id])) break; }
  for(let f=0;f<30;f++) step(c,1/30);
  if(p.open(c)) return {r:'opened', c};
  return {r: c.counts[job]===n0?'back':'WASTED', c};
}
// can places k.. still be opened from state s, with whatever openers are left? (greedy: first walker and job that work)
function finishFrom(s,k){
  for(;k<PLACES.length;k++){
    const p=PLACES[k], probe=clone(s), seen=new Set(); let next=null;
    for(let f=0;f<30*70&&!next;f++){ step(probe,1/30); if(f%6) continue;
      for(const b of probe.lems){ if(next||!b.alive||b.state!=='walk'||b.aim) continue;
        for(const j of p.t==='wall'?['tunnel']:['dig','slant']){ if(!probe.counts[j]) continue;
          const key=j+','+Math.round(b.x)+','+Math.round(b.y)+','+b.dir; if(seen.has(key)) continue; seen.add(key);
          const t=tryGive(probe,b.id,j,p); if(t.r==='opened'){ next=t.c; break; } } } }
    if(!next) return false; s=next;
  }
  for(let f=0;f<30*150&&!s.over;f++) step(s,1/30);
  return s.home===level.total;
}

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
