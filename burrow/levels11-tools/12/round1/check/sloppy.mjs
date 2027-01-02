// players. Taps go through the real give() at once, as in the game (the page gives at the touch).
import {level,P,JOBS,DT,fresh,nOpen,give,step,walker,busy,anyBusy,canFinish} from './lib.mjs';
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
const N=+process.argv[2]||400, spentOf=(s)=>JOBS.reduce((a,q)=>a+level.jobs[q]-s.counts[q],0);
const gauss=(r)=>Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r());
// clumsy: knows the next opening. Picks a spot (centre of gap + error sd), taps the first walker crossing it, any allowed job there.
function clumsy(r,sd,again){ const s=fresh(); let next=2,spot=null,job=null,retry=0,taps=0;
  const pick=()=>{const k=nOpen(s); if(k>4) return; const p=P[k]; spot={k,x:p.t==='gap'?(p.a+p.b)/2+gauss(r)*sd:null}; const a=p.t==='wall'?['tunnel']:['dig','slant'].filter(j=>s.counts[j]); job=a[Math.floor(r()*a.length)];};
  while(!s.over&&s.time<420){ step(s,DT); const k=nOpen(s); if(k<5&&s.time>next){ if(!spot||spot.k!==k) pick(); if(!job) break; const p=P[k];
      if(!anyBusy(s)||again) for(const b of s.lems){ if(!walker(b)||Math.abs(b.y-p.y)>9) continue; const hit=p.t==='gap'?Math.abs(b.x-spot.x)<1.2:((p.a+p.b)/2-b.x)*b.dir>0&&Math.sign((p.a+p.b)/2-b.x)===(p.from===1?1:-1)&&r()<.02; if(!hit) continue;
        if(anyBusy(s)&&r()>again) { next=s.time+1; break; } taps++; const ok=give(s,b,job); if(!ok) retry++; spot=null; next=s.time+(ok?1.2:0.8); break; } }
    if(s.time>60&&k<5){const p=P[k]; if(p.t==='wall'?!s.counts.tunnel:!(s.counts.dig+s.counts.slant)) break;} }
  return {home:s.home,lost:s.lost,waste:spentOf(s)-nOpen(s),refused:retry,taps,t:s.time}; }
// child: no understanding. Every `gap` s a random job on a random walker.
function child(r,gap,lim=300){ const s=fresh(); let next=3,taps=0; while(!s.over&&s.time<lim){ step(s,DT); if(s.time>next){ next+=gap*(.5+r()); const w=s.lems.filter(walker), js=JOBS.filter(j=>s.counts[j]); if(w.length&&js.length){ taps++; give(s,w[Math.floor(r()*w.length)],js[Math.floor(r()*js.length)]); } } }
  return {home:s.home,lost:s.lost,waste:spentOf(s)-nOpen(s),refused:0,taps,t:s.time,open:nOpen(s),stuck:s.home<8&&!canFinish(s).ok}; }
const sum=(n,a)=>{const w=a.filter(x=>x.home>=8).length; console.log(n.padEnd(58),'runs',a.length,'won',(100*w/a.length).toFixed(1)+'%','lost lemmings',a.reduce((q,x)=>q+x.lost,0),'mean refused',(a.reduce((q,x)=>q+x.refused,0)/a.length).toFixed(1),'mean taps',(a.reduce((q,x)=>q+x.taps,0)/a.length).toFixed(1),a[0].stuck===undefined?'':'stuck for good '+(100*a.filter(x=>x.stuck).length/a.length).toFixed(1)+'%');};
for(const sd of [3,6,10,15]) for(const ag of [0,.1,.3,1]){ const r=createRandom(99+sd*10+ag*7); sum(`knows the idea, aim error sd ${sd} u, taps again while one works p=${ag}`,Array.from({length:N},()=>clumsy(r,sd,ag))); }
for(const g of [.5,1,2,4]) { const r=createRandom(7+g*10); sum(`knows nothing: random job, random lemming, every ${g} s, 300 s`,Array.from({length:N},()=>child(r,g))); }
