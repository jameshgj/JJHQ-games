// A: Build refusal truth; pending jobs conserved. Random play on all live levels (not 9, 10); each Build answered is replayed on a copy
import {R,load,make,clone,DT} from './lib.mjs';
const names=['level1','dig-down','stand-guard','turn-back','soft-landing','up-and-over','hold-the-line','two-ways-down'];const rnd=R.createRandom(+process.argv[2]||9);const N=+process.argv[3]||12;
const c={build:0,refused:0,took0:0,refLay:0,aim:0,begun:0,back:0,dbl:0,lostjob:0,badDig:0,digs:0,digRef:0};const ex=[];
for(const n of names){const L=load(n);L.level={...L.level,jobs:{guard:3,dig:20,tunnel:20,slant:20,climb:0,glide:3,build:40}};
 for(let g=0;g<N;g++){const s=make(L);let next=2;const pend=new Map();
  while(!s.over&&s.time<110){
   if(s.time>next){next=s.time+0.3+rnd()*2.5;const w=s.lems.filter(b=>b.alive&&b.state==='walk'&&!b.aim);if(w.length){const b=w[Math.floor(rnd()*w.length)];const j=['build','build','tunnel','dig','slant','guard'][Math.floor(rnd()*6)];
     const before=s.counts[j];
     if(j==='build'&&!L.level.stair){c.build++;const t=clone(s),q=t.lems[b.id];const wood0=t.grid.wood.reduce((a,z)=>a+z,0);const ok=R.give(t,q,'build');
       // independent truth: force the builder state by hand and see if a piece comes
       const f=clone(s),p=f.lems[b.id];p.state='build';p.t=0.85*0.6;p.q=0;p.baked=false;p.aim=null;p.sx=p.x+p.dir*3;p.sy=p.y-3+4.2;let laid=0;const e0=f.emit;f.emit=(ty,d)=>{if(ty==='stepPlaced'&&d.lem===p)laid++;};for(const o of f.lems)if(o!==p)o.alive=false;for(let i=0;i<30&&!laid&&p.state==='build';i++)R.step(f,DT);
       if(!ok&&laid){c.refLay++;ex.push(['refused but could lay',n,b.x,b.y,b.dir]);}if(ok&&!laid){c.took0++;ex.push(['took, no piece',n,b.x,b.y,b.dir]);}if(!ok)c.refused++;}
     if(j==='dig'||j==='slant'||j==='tunnel'){const t=clone(s),q=t.lems[b.id];const id=q.id;let dug=0,cnt=t.counts[j];const ok=R.give(t,q,j);c.digs++;if(!ok)c.digRef++;else if(!q.aim&&!(L.level.shaft)){t.emit=(ty,d)=>{if(ty==='dug')dug++;};for(const o of t.lems)if(o!==q)o.alive=false;const wood=t.grid.solid.reduce((a,z)=>a+z,0)-t.grid.stair.reduce((a,z)=>a+z,0);for(let i=0;i<400&&['dig','slant','tunnel'].includes(q.state);i++)R.step(t,DT);const after=t.grid.solid.reduce((a,z)=>a+z,0)-t.grid.stair.reduce((a,z)=>a+z,0);if(after>=wood&&t.counts[j]<cnt){c.badDig++;ex.push(['spent, no ground dug',j,n,b.x,b.y,b.dir]);}}}
     const ok=R.give(s,b,j);if(ok&&b.aim){c.aim++;pend.set(b.id,{j,t:s.time});}}}
   const cb={...s.counts};R.step(s,DT);
   const byJob={};for(const [id,p] of pend){const b=s.lems[id];if(b.aim&&b.alive){if(s.time-p.t>60){ex.push(['pending 60 s',n,p.j,b.x,b.y]);p.t=1e9;}continue;}pend.delete(id);if(b.state!==p.j)ex.push(['ended',n,p.j,id,b.state,b.x,b.y,s.say,s.time]);const begun=(b.state===p.j)||(p.j==='tunnel'&&b.state==='tunnel');byJob[p.j]??={end:0,begun:0};byJob[p.j].end++;if(begun){byJob[p.j].begun++;c.begun++;}else c.back++;}
   for(const j of R.JOB_KEYS){const gain=s.counts[j]-cb[j],e=byJob[j]||{end:0,begun:0};if(e.end-e.begun!==gain&&!(gain>0&&e.end===0)){c.lostjob++;ex.push(['ctx',JSON.stringify(s.lems.filter(b=>['tunnel','walk','fall','build'].includes(b.state)&&byJob[j]).map(b=>[b.id,b.state,+b.x.toFixed(1),+b.y.toFixed(1),b.dir])).slice(0,300),s.say,+s.time.toFixed(1)]);ex.push(['job count off',n,j,gain,e]);}if(gain>0&&e.end===0)c.dbl++;}
  }}}
console.log(JSON.stringify(c));const kinds={};for(const e of ex){(kinds[e[0]]??=[]).push(e.slice(1).map(v=>typeof v==='number'?+v.toFixed(1):v));}for(const k in kinds)console.log(k,kinds[k].length,JSON.stringify(kinds[k].slice(0,6)));
