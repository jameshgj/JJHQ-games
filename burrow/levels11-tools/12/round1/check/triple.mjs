// the ways to be stuck by a habit: three Tunnels given at wall 1; two Dig/Slant at gap 1 and again at gap 2. What does the game say?
import {level,P,DT,clone,fresh,nOpen,give,step,settle,walker,canFinish} from './lib.mjs';
function go(habit,label){ const s=fresh(); const log=[]; let last=-9,n=[0,0,0,0,0];
  for(let f=0;f<300*30&&!s.over&&!s.stuck;f++){ step(s,DT); const k=nOpen(s); if(k>4) continue; const p=P[k];
    for(let q=Math.max(0,k-1);q<=k;q++){ const pp=P[q]; const want=habit[q]; if(n[q]>=want) continue; for(const b of s.lems){ if(n[q]>=want||!walker(b)||b.y!==pp.y) continue; if(pp.t==='gap'&&(b.x<pp.a||b.x>pp.b)) continue; if(pp.t==='wall'&&(b.dir!==pp.from||s.time-last<.6)) continue;
        for(const j of pp.t==='wall'?['tunnel']:['dig','slant']) if(s.counts[j]&&give(s,b,j)){ n[q]++; last=s.time; log.push(`${j}@${pp.n} ${s.time.toFixed(1)}s`); break; } } } }
  console.log(label,'|',log.join(', '),'| home',s.home,'lost',s.lost,'stuck',s.stuck,'t',s.time.toFixed(0),'left',JSON.stringify(s.counts),'openings',nOpen(s),'can finish',canFinish(s).ok); }
go([1,1,1,1,1],'one each'); go([1,2,1,2,1],'two at each wall'); go([1,3,1,1,1],'three at wall 1'); go([2,1,1,1,1],'two at gap 1'); go([2,1,2,1,2],'two at each gap'); go([2,2,1,1,1],'two at gap1 and wall1');
