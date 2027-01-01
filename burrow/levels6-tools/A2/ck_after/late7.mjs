// first Build by lemming 0 at x~240, then every second job at every place; failures: rescue 1 then 2 more
import fs from 'node:fs';import {R,load,make,clone,cls,DT} from './lib.mjs';import {taps,toEnd,rescue,show} from './tree.mjs';
const L=load('hold-the-line');const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=+process.argv[2]))R.step(s,DT);R.give(s,s.lems[0],'build');
const n={};for(const a of taps(s,{every:1,bin:8})){if(!a.ok){const k='refused '+a.at.job+' '+a.why;n[k]=(n[k]||0)+1;continue;}const e=toEnd(clone(a.s));let k=a.at.job+' '+cls(e);
 if(e.home<8){let r=rescue(a.s,1,{every:1,bin:12});if(!r&&a.at.job!=='build')r=rescue(a.s,2,{every:1.5,bin:15});k+=r?' rescued'+(r.length-1):' NONE';console.log(show(a.at),e.home,'home',e.lost,'lost',r?r.map(z=>typeof z==='number'?z+' home':show(z)).join(' ; '):'NO RESCUE '+JSON.stringify([...new Set(e.deaths)]));}
 n[k]=(n[k]||0)+1;}
console.log(n);
