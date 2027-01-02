// 3b. two stray jobs: random pairs. Right player (own), with two wasted jobs put in at random moments. Then: can it be finished?
import {level,P,JOBS,DT,clone,fresh,nOpen,give,step,settle,walker,canFinish} from './lib.mjs';
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
const rnd=createRandom(4242), N=+process.argv[2]||1500; const rows={}; let pairs=0,bad=0,wrong=0,lost=0;
const spent=(s)=>JOBS.reduce((a,q)=>a+level.jobs[q]-s.counts[q],0), waste=(s)=>spent(s)-nOpen(s);
// one wasted job from state s: play on rightly, choosing at random when to let a stray in
function stray(s,info0){ s=clone(s); const until=s.time+rnd()*(info0?22:45); let info=null; const w0=waste(s); const order=rnd()<.5?['dig','slant']:['slant','dig'];
  for(let f=0;f<150*30&&!s.over;f++){ const k=nOpen(s);
    if(s.time>until) for(const b of s.lems) if(walker(b)&&f%3===0) for(const j of JOBS){ if(!s.counts[j]) continue; const e=clone(s); if(!give(e,e.lems[b.id],j)) continue; settle(e); if(waste(e)>w0){ info={j,at:P.filter(p=>Math.abs(p.y-b.y)<9).map(p=>p.n).join('/'),next:k<5?P[k].n:'none',t:s.time}; return {s:e,info}; } }
    if(k<5&&f%3===0){ const p=P[k]; for(const b of s.lems){ if(!walker(b)||Math.abs(b.y-p.y)>9) continue; let did=false; for(const j of p.t==='wall'?['tunnel']:order){ if(!s.counts[j]||rnd()<.97) continue; const e=clone(s); if(!give(e,e.lems[b.id],j)) continue; const g=clone(e); settle(g); if(nOpen(g)>k&&waste(g)===w0){ give(s,s.lems[b.id],j); did=true; break; } } if(did) break; } }
    step(s,DT); }
  return null; }
let none=0;
for(let i=0;i<N;i++){ const a=stray(fresh()); if(!a){none++;continue;} const b=stray(a.s,true); if(!b){none++;continue;} pairs++; const r=canFinish(b.s); lost+=r.lost||0;
  const fam=(j)=>j==='tunnel'?'T':'D', key=[fam(a.info.j)+fam(b.info.j),a.info.j+'@'+a.info.at+'(next '+a.info.next+')',b.info.j+'@'+b.info.at+'(next '+b.info.next+')'];
  for(const q of [key[0],'  '+key.join(' ')]){ rows[q]??=[0,0]; rows[q][0]++; if(!r.ok) rows[q][1]++; } if(!r.ok) bad++; if(r.ok===(a.info.j==='tunnel')===(b.info.j==='tunnel')) wrong; }
console.log('pairs',pairs,'no pair found',none,'unfinishable',bad,(100*bad/pairs).toFixed(1)+'%','lost',lost);
for(const [k,v] of Object.entries(rows).sort((a,b)=>b[1][0]-a[1][0]).slice(0,45)) console.log(k,'n',v[0],'unfinishable',v[1]);
