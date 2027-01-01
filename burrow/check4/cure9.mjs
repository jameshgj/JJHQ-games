import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const [i0,i1,j0,j1]=process.argv.slice(2,6).map(Number);const L=load('long-way-round');if(i1)for(let j=j0;j<j1;j++)for(let i=i0;i<i1;i++){L.cells[j*480+i]=(L.cells[j*480+i]&~4)|3;}
let prev=null;const s0=make(L);while(!(s0.lems[0]&&s0.lems[0].x>=162))R.step(s0,DT);
for(let X=163;X<=241;X=+(X+0.25).toFixed(3)){while(s0.lems[0].x+0.8<X)R.step(s0,DT);const s=clone(s0);s.lems[0].x=X;let k;if(!R.give(s,s.lems[0],'build'))k=s.refusal.text;else{while(s.time<60&&!s.over){R.step(s,DT);const q=s.lems.find(q=>q.alive&&q.state==='walk'&&q.dir<0&&q.x<150);if(q){R.give(s,q,'guard');break;}}const f=rest(s,L);k=f.home+' home '+[...new Set(f.deaths.map(d=>d.split(',')[0]))].join(' ');}
 if(k!==prev){console.log('x',X,k);prev=k;}}
