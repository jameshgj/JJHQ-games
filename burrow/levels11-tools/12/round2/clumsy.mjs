// the checker's player who knows the idea, aims `sd` units off and taps again while one works with chance p (built tray)
import {P,DT,nOpen,walker,anyBusy,fresh,step,give} from './lib.mjs';
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
const N=+process.argv[2]||1000;
function clumsy(r,sd,again){ const s=fresh(); let next=2,spot=null,job=null;
  while(!s.over&&s.time<300){ step(s,DT); const k=nOpen(s); if(k<5&&s.time>next){ const p=P[k]; if(!spot||spot.k!==k||!s.counts[job]){ const a=p.t==='wall'?['tunnel'].filter(j=>s.counts[j]):['dig','slant'].filter(j=>s.counts[j]); if(!a.length){ if(anyBusy(s)||s.lems.some(b=>b.alive&&b.state==='fall')) continue; break; } job=a[Math.floor(r()*a.length)]; spot={k,x:(p.a+p.b)/2+Math.sqrt(-2*Math.log(r()+1e-9))*Math.cos(6.2832*r())*sd}; }
      const b=s.lems.find(b=>walker(b)&&Math.abs(b.y-p.y)<9&&(p.t==='gap'?Math.abs(b.x-spot.x)<1.2:b.dir===p.from&&(p.from<0?b.x>p.b:b.x<p.a)&&r()<.02)); if(!b) continue; if(anyBusy(s)&&r()>again){next=s.time+1;continue;} const ok=give(s,b,job); spot=null; next=s.time+(ok?1.2:.8); } } return s.home; }
for(const sd of [3,8,15]){ const o=[]; for(const ag of [0,.1,.3,1]){ const r=createRandom(5+ag*100+sd*1000); let w=0,all=0,lost=0; for(let i=0;i<N;i++){ const h=clumsy(r,sd,ag); if(h>=8) w++; if(h===10) all++; } o.push(`p=${ag}: pass ${(100*w/N).toFixed(1)}% (all ten ${(100*all/N).toFixed(1)}%)`);} console.log('aim sd',sd,'|',o.join(' | ')); }
