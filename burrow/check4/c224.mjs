// wrong first Guard on lemming 0 (or w) at X; second Guard on the first back at <=GL; then release #1 at t2 (before any Build); Build by the front walker at BX after; sweep release times
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';import {crosses} from './pol.mjs';
const n=process.argv[2],GL=+process.argv[3],[blo,bhi]=process.argv[4].split(',').map(Number),xs=process.argv[5].split(',').map(Number),w=+(process.argv[6]||0);const L=load(n);
for(const X of xs){const s=make(L);while(!(s.lems[w]&&s.lems[w].x>=X))R.step(s,DT);if(!R.give(s,s.lems[w],'guard'))continue;let g2=null;while(!g2&&!s.over){R.step(s,DT);const b=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir<0&&b.x<=GL);if(b&&R.give(s,b,'guard'))g2=s.time;}
 const res=[];for(let d=0.2;d<16;d+=0.4){const c=clone(s);while(c.time<g2+d)R.step(c,DT);R.release(c,c.lems[w]);const rx=c.lems[w];let bt=null;
  while(!c.over&&c.time<g2+d+60&&bt===null){R.step(c,DT);const f=c.lems.filter(b=>b.alive&&b.state==='walk'&&b.dir>0&&b.x>=blo&&b.x<=bhi).sort((a,b)=>b.x-a.x)[0];if(f&&!c.lems.some(o=>o.alive&&o.dir>0&&o.state==='walk'&&o.x>f.x)&&R.give(c,f,'build'))bt=c.time;}
  res.push(rest(c,L).home);}
 console.log(n,'wrong guard x',X,'g2 t',g2?.toFixed(1),'released 0.2..16 s after ->',res.join(' '));}
