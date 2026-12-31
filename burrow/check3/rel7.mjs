import {R,load,make,DT,cls} from './lib.mjs';import {toEnd} from './tree.mjs';
const L=load('hold-the-line');
{const r=[];for(let T=9;T<40;T+=1){const s=make(L);let g0=0,G=null;while(!s.over&&s.time<T){R.step(s,DT);const l=s.lems[0];if(!l)continue;if(!g0&&l.x>=240){R.give(s,l,'build');g0=1;}
 if(g0&&!G){const g=s.lems.find(b=>b.dir<0&&b.x<185&&b.state==='walk'&&b.y>430&&b.y<450);if(g&&R.give(s,g,'guard'))G=g;}}
 if(G)R.release(s,G);r.push(T+':'+toEnd(s).home);}console.log('release at t -> home',r.join(' '));}
// three Builds instead of two: do the dead ends go?
import {taps,rescue,show} from './tree.mjs';import {clone} from './lib.mjs';
const L3={...L,level:{...L.level,jobs:{...L.level.jobs,build:3}}};
const s=make(L3);while(!(s.lems[0]&&s.lems[0].x>=240))R.step(s,DT);R.give(s,s.lems[0],'build');
const n={};for(const a of taps(s,{every:1.5,bin:8,jobs:['build']})){if(!a.ok)continue;const e=toEnd(clone(a.s));let k=cls(e);if(e.home<8){const r=rescue(a.s,1,{every:1,bin:8});k+=r?' rescued':' NONE';if(!r)console.log(show(a.at),e.home);}n[k]=(n[k]||0)+1;}
console.log('with 3 Builds',n);
for(const X of [362,364.4,372.6,373.4]){const s=make(L3);let g0=0,b=null;while(!b){R.step(s,DT);const l=s.lems[0];if(!l)continue;if(!g0&&l.x>=240){R.give(s,l,'build');g0=1;}
 if(g0===1){const g=s.lems.find(b=>b.dir<0&&b.x<185&&b.state==='walk'&&b.y>430&&b.y<450);if(g){R.give(s,g,'guard');g0=2;}}
 if(l.y>434&&l.x>=X&&l.state==='walk'){b=1;R.give(s,l,'build');}}
 const r=rescue(s,1,{every:0.5,bin:5});console.log('3 builds, second at',X,r?show(r[0])+' '+r[1]:'NONE');}
