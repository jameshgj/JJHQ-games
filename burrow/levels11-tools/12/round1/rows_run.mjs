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

const script=(await import(dir+'demo.js')).default;
const rows=JSON.parse(fs.readFileSync('/home/claude/work/out/levels11/12/sweep.json')).filter(r=>r.cls==='stuck');
const out={};
for(const r of rows){
  const i=script.findIndex(a=>a.key===r.tap), s=createGame(level,cells); s.script={}; const sent={}; let moved=false;
  for(let f=0;f<30*200&&!s.stuck&&!s.over;f++){
    if(!moved && s.time>=r.t-0.05){ const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&l.dir===r.dir&&Math.abs(l.x-r.x)<1.5&&Math.abs(l.y-r.y)<4); if(b&&give(s,b,r.job)) moved=true; }
    for(let n=0;n<script.length;n++){ const a=script[n]; if(n===i||sent[n]) continue; const b=s.lems.find(l=>l.alive&&a.when(l,s)); if(b&&give(s,b,a.job)) sent[n]=true; }
    step(s,1/30);
  }
  let m=0; while(m<PLACES.length&&PLACES[m].open(s)) m++;
  const ok=moved&&finishFrom(s,m);
  const k=r.tap+' '+(r.spare||''); out[k]??={rows:0,moved:0,finished:0}; out[k].rows++; if(moved) out[k].moved++; if(ok) out[k].finished++;
}
console.log(JSON.stringify(out,null,1));
