import {R,load,make,clone,cls,DT} from './lib.mjs';import {taps,toEnd,rescue,show} from './tree.mjs';
const L=load('hold-the-line'),s0=make(L);
// first Build by any lemming; result with nothing else; then the best windows for a second Build only
for(const a of taps(s0,{every:0.5,bin:6,jobs:['build'],maxT:8})){if(!a.ok)continue;const e=toEnd(clone(a.s));const w=[];
 for(const b of taps(a.s,{every:0.5,bin:6,jobs:['build']})){if(!b.ok)continue;const z=toEnd(clone(b.s));w.push([b.at.x,b.at.y,b.at.dir,z.home]);}
 const g=w.filter(q=>q[3]>=8);const hist={};w.forEach(q=>hist[q[3]]=(hist[q[3]]||0)+1);
 console.log(show(a.at),'alone:',e.home,'home',e.lost,'lost; second Build: wins',g.length,'of',w.length,JSON.stringify(hist),'ON SHELF wins',g.filter(q=>q[1]>455).length,'/',w.filter(q=>q[1]>455).length);}
