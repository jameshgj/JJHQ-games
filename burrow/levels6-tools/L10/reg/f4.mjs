// contiguous windows (frames at 1/30 s) of the second Build, and the same plays at other frame rates
import fs from 'node:fs';import {two} from './noguard_full.mjs';
const fl=JSON.parse(fs.readFileSync('f3.json'));const m={};for(const f of fl)(m[f.ID+'|'+f.t1+'|'+f.x1+'|'+f.who]??=[]).push(f);
const W=[];for(const k in m){const a=m[k].sort((p,q)=>p.t2-q.t2);let r=[a[0]];const push=()=>W.push({k,n:r.length,x:[r[0].x2,r.at(-1).x2],t:[r[0].t2,r.at(-1).t2],home:[...new Set(r.map(f=>f.home))].join()});
 for(let i=1;i<a.length;i++){if(a[i].t2-a[i-1].t2>.04){push();r=[];}r.push(a[i]);}push();}
W.sort((a,b)=>b.n-a.n);console.log('windows',W.length,'longest:');for(const w of W.slice(0,8))console.log(JSON.stringify(w));
fs.writeFileSync('f4.json',JSON.stringify(W));
for(const fps of [20,30,45,60,120]){const h={};for(let i=0;i<fl.length;i+=11){const f=fl[i];const r=two(f.ID,f.t1,f.who,f.t2,{frame:1/fps});h[r.home]=(h[r.home]||0)+1;}console.log(fps,'fps',JSON.stringify(h));}
