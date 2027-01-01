// after a good first Build and no guard: a Build by each walker on the shelf, every 2 units: which places get the three out
import {R,load,make,clone,DT} from './lib.mjs';import {taps,toEnd,show} from './tree.mjs';
const L=load('hold-the-line');const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=+process.argv[2]))R.step(s,DT);R.give(s,s.lems[0],'build');
const m={R:{},L:{},'Rf':{},'Lf':{}};for(const a of taps(s,{every:0.1,bin:3,jobs:['build']})){if(a.at.y<455)continue;const k=(a.at.dir>0?'R':'L');const x=Math.floor(a.at.x/5)*5;const v=a.ok?toEnd(clone(a.s)).home:'refused';(m[k][x]??=new Set()).add(v);}
for(const k in m)console.log(k,Object.entries(m[k]).sort((a,b)=>a[0]-b[0]).map(([x,v])=>x+':'+[...v].join('/')).join('  '));
