// as c224, (A) human pace: release, then Build given 0.5/1/1.5 s later to the front walker if any before the water; (B) Build first by a walker in front of the wrong guard, then release 1 s later
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load('long-way-round');for(let j=352;j<366;j++)for(let i=270;i<276;i++)L.cells[j*480+i]=(L.cells[j*480+i]&~4)|3;const xs=process.argv[2].split(',').map(Number),GL=150,w=+(process.argv[3]||0);
const st=(a)=>`min ${Math.min(...a)} fails ${a.filter(h=>h<8).length}/${a.length} zero ${a.filter(h=>h===0).length}`;
for(const X of xs){const s=make(L);while(!(s.lems[w]&&s.lems[w].x>=X))R.step(s,DT);if(!R.give(s,s.lems[w],'guard'))continue;let g2=null;while(!g2&&!s.over){R.step(s,DT);const b=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir<0&&b.x<=GL);if(b&&R.give(s,b,'guard'))g2=s.time;}
 const A={0.5:[],1:[],1.5:[]},B=[],Bb=[];let ex='';
 for(let d=0.4;d<16;d+=0.5){const c0=clone(s);while(c0.time<g2+d)R.step(c0,DT);
  for(const r in A){const c=clone(c0);R.release(c,c.lems[w]);const t=c.time+ +r;while(c.time<t)R.step(c,DT);let ok=0;while(!c.over&&!ok&&c.time<t+20){const f=c.lems.filter(b=>b.alive&&b.state==='walk'&&b.dir>0&&b.x>=165&&b.x<=238).sort((a,b)=>b.x-a.x)[0];if(f&&R.give(c,f,'build'))ok=1;else R.step(c,DT);}A[r].push(rest(c,L).home);}
  for(const q of c0.lems){if(q.state!=='walk'||q.x<165||q.x>238)continue;for(const dl of [4]){const c=clone(c0);const f=c.lems[q.id];if(q.dir<0||!R.give(c,f,'build'))continue;const t=c.time+dl;while(c.time<t)R.step(c,DT);R.release(c,c.lems[w]);const h=rest(c,L).home;(dl===1?B:Bb).push(h);if(h<8)ex=`x${q.x.toFixed(0)} t${c0.time.toFixed(1)} rel+${dl} -> ${h}`;}}}
 console.log('x',X,'| release then Build +0.5:',st(A[0.5]),' +1:',st(A[1]),' +1.5:',st(A[1.5]),'| Build then release +1:',st(B),' +4:',st(Bb),ex);}
