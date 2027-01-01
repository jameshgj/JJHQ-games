// one Build by lemming 0 at each place, no Guard, nothing else: home count; which #0 x still clears the water
import {R,level,make,DT,until,end,give} from './l.mjs';
const o={};for(let x=212;x<=360;x+=2){const s=make();if(!until(s,s=>s.lems[0]&&(!s.lems[0].alive||s.lems[0].x>=x))||!s.lems[0].alive){o[x]='dead';continue;}if(!give(s,0,'build')){o[x]='ref';continue;}const at=s.lems[0].x;end(s);o[Math.round(at)]=s.home;}
console.log(Object.entries(o).map(([x,h])=>x+':'+h).join(' '));
