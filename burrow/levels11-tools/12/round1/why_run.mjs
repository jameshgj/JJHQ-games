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
const result={}; const wasted=[];
const only=(process.argv[2]||'1 2 3 12 13 23').split(' ');
for(const slantAt of only){            // which lid is opened by the slant: 1st, 2nd or 3rd
  let s=createGame(level,cells), lidNo=0;
  for(let k=0;k<PLACES.length;k++){
    const p=PLACES[k]; const job = p.t==='wall'?'tunnel':(slantAt.includes(String(++lidNo))?'slant':'dig');
    // sample this stage
    const seen=new Set(); let probe=clone(s), next=null; const n={refused:0,opened:0,back:0,WASTED:0}; const how={};
    for(let f=0;f<30*70;f++){
      step(probe,1/30);
      if(f%6) continue;
      for(const b of probe.lems){
        if(!b.alive||b.state!=='walk'||b.aim) continue;
        for(const j of ['dig','tunnel','slant']){
          if(!probe.counts[j]) continue;
          const key=j+','+Math.round(b.x)+','+Math.round(b.y)+','+b.dir; if(seen.has(key)) continue; seen.add(key);
          const t=tryGive(probe,b.id,j,p); n[t.r]++;
          if(t.r==='opened') how[j]=(how[j]||0)+1;
          if(t.r==='WASTED') wasted.push({open:PLACES.slice(0,k).map(q=>q.open(probe)?1:0).join(''), ok: (job2=>finishFrom(t.c,k+(p.open(t.c)?1:0)))(), slantAt,stage:p.n,job:j,x:+b.x.toFixed(1),y:b.y,dir:b.dir,t:+probe.time.toFixed(1),counts:JSON.stringify(probe.counts)});
          if(t.r==='opened'&&j===job&&!next&&probe.time>s.time+3) next=t.c;
        }
      }
    }
    console.log('slant on lid(s) '+slantAt+', stage '+p.n+': tries '+seen.size+' '+JSON.stringify(n)+' opened by '+JSON.stringify(how));
    if(!next){ console.log('  could not open '+p.n+' with '+job); break; }
    s=next;
  }
  // finish: everyone home
  for(let f=0;f<30*120&&!s.over;f++) step(s,1/30);
  console.log('  end: home '+s.home+' of '+level.total+' lost '+s.lost);
}
const bad=wasted; const agg={}; for(const w of wasted){const k=w.stage+' '+w.job+' opened:'+w.open; (agg[k]??=[]).push(Math.round(w.x)+(w.dir>0?'>':'<')+'@'+w.t)} for(const k in agg) console.log(k, agg[k].length, agg[k].slice(0,8).join(' '));
console.log('WASTED tries: '+wasted.length+', of which no way to finish: '+bad.length);
for(const w of []) console.log(' ',JSON.stringify(w));
