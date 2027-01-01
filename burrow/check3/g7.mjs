import {R,load,make,clone,cls} from './lib.mjs';import {taps,toEnd,rescue,show} from './tree.mjs';
const L=load('hold-the-line'),s0=make(L);
for(const a of taps(s0,{every:0.5,bin:6,jobs:['guard'],maxT:6.6})){if(!a.ok)continue;const t=Date.now();const r=rescue(a.s,2,{every:1,bin:12});console.log(show(a.at),'->',r?r.map(z=>typeof z==='number'?z+' home':show(z)).join(' ; '):'NONE',Date.now()-t,'ms');}
