// 4. the wave. Random arrivals at a door on a flat floor; order of arrival noted from outside.
import {V,made,lem,game,SNOW,DT,load,NAMES,nextTap} from './lib.mjs';
function rng(a){return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^(a>>>15),a|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
for(const k of ['r3','rB']){const R=V[k];let bad=0,n=0,same=0,few=0,last=0,fin=0,inv=0,ex=[];
 for(let g=0;g<4000;g++){const q=rng(g+1),total=1+Math.floor(q()*10),need=1+Math.floor(q()*total);
  const L=made(480,400,{total,need,door:{x:300,y:200},spawn:{first:1e9,every:1,x:50,y:200,dir:1}});L.put(0,200,479,399,SNOW);
  const ev=[];const s=game(R,L,(t,d)=>{if(t==='passed'||t==='over')ev.push([t,s.time]);});s.spawned=total;
  const clump=q()<.4;const X=100+q()*100;const come=q()<.3?Math.floor(q()*total):total;
  for(let i=0;i<total;i++){const left=q()<.5;const b=i<come?(clump?lem(s,i%2&&q()<.5?Math.min(470,600-X):X,200,1,{v:24}):lem(s,left?310+q()*150:290-q()*250,200,left?-1:1,{v:24*(.93+.14*q())})):lem(s,30+i*2,200,1,{state:'guard'});if(b.x>300)b.dir=-1;}
  const order=[],home=[];const dt=[1/60,1/30,.05,.1][g%4];let finished=false;
  // note arrivals inside a step in lems order: same-step ties judged as a set
  const at=new Map(),out=new Map();
  while(!s.over&&s.time<60){const h0=s.home;R.step(s,dt);const now=s.lems.filter(b=>b.state==='exit'&&!at.has(b));for(const b of now){at.set(b,s.time);order.push(b);}
   for(const b of s.lems)if(at.has(b)&&!b.alive&&!out.has(b))out.set(b,s.time);
   if(s.home>s.lems.filter(b=>b.state==='exit'&&!b.alive).length)inv++;
   if(s.guardsOnly)break;
   if(q()<.0005){R.finish(s);finished=true;fin++;}}
  n++;const wav=s.lems.filter(b=>b.wave>0);let ok=true,why='';
  if(order.length<need){few++;if(wav.length)ok=false,why='waver though too few';}
  else{if(wav.length!==1)ok=false,why='wavers '+wav.length;else{const t=at.get(order[need-1]);if(Math.abs(at.get(wav[0])-t)>1e-9)ok=false,why='waver is not the need-th to arrive, is '+(order.indexOf(wav[0])+1)+' of need '+need;
    if(order.filter(b=>at.get(b)===t).length>1)same++;}}
  if(!finished)for(const b of order){const d=out.get(b)-at.get(b),w=(b.wave?2:1.15);if(!(d>w-.03-dt&&d<w+.05+dt))ok=false,why='leave took '+d;}
  if(!finished&&come===total){if(!s.over||s.home!==total)ok=false,why='did not end: '+s.home;if(wav[0]&&[...out].sort((a,b)=>b[1]-a[1])[0][0]===wav[0])last++;}
  if(!ok){bad++;if(ex.length<3)ex.push([g,why]);}}
 console.log(k,{n,bad,same,few,waverLastOut:last,finished:fin,countWrong:inv,ex});}
// real levels: the waver is the need-th arrival, also with some lost (an extra lemming removed early)
if(0)for(const nme of NAMES){const L=await load(nme);for(const kill of [[],[4],[4,6],[4,6,7]]){const R=V.rB;const s=game(R,L);s.script={};const ord=[];let waited=0;
 while(!s.over&&s.time<300){const t=nextTap(s,L.script);if(t)t.release?R.release(s,t.b):R.give(s,t.b,t.job);
  for(const id of kill){const b=s.lems[id];if(b&&b.alive&&b.state==='walk'&&!b.aim&&b.t>1){b.state='dead';b.t=0;s.lost++;}}
  R.step(s,DT);for(const b of s.lems)if(b.state==='exit'&&!ord.includes(b))ord.push(b);if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);}
 console.log(nme,'killed',kill.length,'home',s.home,'over',s.over,'passed',s.passed,'waver is arrival no.',ord.map((b,i)=>b.wave?i+1:0).filter(Boolean).join()||'none',s.endReason);}}
