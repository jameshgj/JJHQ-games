// the checker's know-nothing player (random job on a random walker), with a note of which decoy it opened
import {level,JOBS,DT,fresh,nOpen,give,step,walker,isSolid} from './lib.mjs';
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
const N=+process.argv[2]||600, gaps=(process.argv[3]||'1,4').split(',').map(Number);
const A=()=>{};
function child(r,gap,lim=300){ const s=fresh(); let next=3; const saw={A:0,B:0};
  while(!s.over&&s.time<lim){ step(s,DT);
    for(const b of s.lems) if(b.alive){ if(b.y>320&&b.y<=431&&b.x<100) saw.A=1; if(b.y>460&&b.y<=561&&b.x<80) saw.B=1; }
    if(s.time>next){ next+=gap*(.5+r()); const w=s.lems.filter(walker), js=JOBS.filter(j=>s.counts[j]); if(w.length&&js.length) give(s,w[Math.floor(r()*w.length)],js[Math.floor(r()*js.length)]); } }
  return {win:s.home>=8,lost:s.lost,...saw,t:s.time}; }
for(const g of gaps){ const r=createRandom(7+g*10); const a=Array.from({length:N},()=>child(r,g));
  const p=(f)=>(100*a.filter(f).length/N).toFixed(1)+'%';
  console.log(`tap every ${g} s, ${N} games: wins ${p(x=>x.win)}  went into A ${p(x=>x.A)} (wins of those ${a.filter(x=>x.A&&x.win).length})  into B ${p(x=>x.B)} (wins without A ${(100*a.filter(x=>!x.A&&x.B&&x.win).length/Math.max(1,a.filter(x=>!x.A&&x.B).length)).toFixed(0)}%)  win if neither ${(100*a.filter(x=>!x.A&&!x.B&&x.win).length/Math.max(1,a.filter(x=>!x.A&&!x.B).length)).toFixed(0)}%  lost ${a.reduce((q,x)=>q+x.lost,0)}`); }
