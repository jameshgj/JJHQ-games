// 1+2. random games: any loss, longest fall, anyone in a room whose opening is not open, anyone home with fewer than five openings. Real tray and a fat tray.
import {level,P,JOBS,DT,fresh,nOpen,give,step,walker} from './lib.mjs';
import {createRandom} from '/home/claude/work/critter/engine/rules.js';
const r=createRandom(777); const decoy=(b)=>(b.y>320&&b.y<=455&&b.x<100)||(b.y>460&&b.y<=585&&b.x<76)||(b.y>590&&b.x<209);
const room=(b)=>decoy(b)?0:b.y<=325?0:b.y<=455?(b.x>=282?1:b.x<250?2:0):b.y<=585?(b.x<262?3:b.x>=294?4:0):5; let inDecoy=0;
function run(name,N,tray,smart){ let lost=0,gd=0,wins=0,maxFall=0,skip=0,homeEarly=0,leastJobs=99,reach=[0,0,0,0,0,0];
  for(let g=0;g<N;g++){ const s=fresh(tray); const ev=s.emit; s.emit=(t,d)=>{ if(t==='landed') maxFall=Math.max(maxFall,d.drop); }; const T0=tray||level.jobs; let next=0; const gap=.3+r()*2.5; let deep=0;
    for(let f=0;s.time<200&&!s.over;f++){ step(s,DT); if(f%10===0){ const k=nOpen(s); deep=Math.max(deep,k); for(const b of s.lems) if(b.alive&&b.state==='walk'&&room(b)>k) skip++; if(s.home>0&&k<5) homeEarly++; }
      if(s.time>next){ next=s.time+gap*(.3+1.4*r()); const w=s.lems.filter(walker),js=JOBS.filter(j=>s.counts[j]); if(w.length&&js.length){ const k=nOpen(s); 
        if(smart&&k<5&&r()<.7){ const q=w.filter(b=>Math.abs(b.y-P[k].y)<9&&(P[k].t==='wall'||b.x>P[k].a-12&&b.x<P[k].b+12)); if(q.length){ give(s,q[Math.floor(r()*q.length)],P[k].t==='wall'?'tunnel':js[Math.floor(r()*js.length)]); continue; } }
        give(s,w[Math.floor(r()*w.length)],js[Math.floor(r()*js.length)]); } } }
    if(s.lems.some(b=>b.alive&&decoy(b))) gd++; lost+=s.lost; reach[deep]++; if(s.home>=8){ wins++; leastJobs=Math.min(leastJobs,JOBS.reduce((a,j)=>a+T0[j]-s.counts[j],0)); } }
  console.log(name,'games',N,'lost',lost,'wins',wins,'fewest jobs in a win',leastJobs,'longest fall landed',maxFall.toFixed(0),'in a room not yet opened',skip,'home before 5 openings',homeEarly,'games ending with someone in a decoy room',gd,'deepest opening reached 0..5',reach.join(' ')); }
run('real tray, random',1500,null,false); run('real tray, half smart',1500,null,true); run('9 of each, half smart',1000,{dig:9,tunnel:9,slant:9},true);
