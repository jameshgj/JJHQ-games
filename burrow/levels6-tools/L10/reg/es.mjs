import fs from 'node:fs';const o=JSON.parse(fs.readFileSync('e2_3_1.json'));
const fl=y=>y<330?300:y<=445?440:y<=580?574:720;
const g={};for(const r of o){const bad=r.lost>0?'LOST':!r.over?'STUCK':'';if(!bad)continue;const k=[bad,r.j,'floor',fl(r.y),'dir',r.d,'x'+Math.floor(r.x/10)*10,r.t<9?'t<9':r.t<16?'t<16':'later'].join(' ');const e=g[k]??={n:0,h:[],y:new Set()};e.n++;e.h.push(r.home);e.y.add(r.y);}
for(const k of Object.keys(g).sort()){const e=g[k];console.log(k,'n',e.n,'home',Math.min(...e.h)+'-'+Math.max(...e.h),'y',Math.min(...e.y)+'-'+Math.max(...e.y));}
