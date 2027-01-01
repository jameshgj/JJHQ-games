// Every flagged Build pair from f1, played through the whole level.
import fs from 'node:fs';import {two} from './noguard_full.mjs';
const fl=[];for(const i of [0,1])for(const o of [0,1])fl.push(...JSON.parse(fs.readFileSync(`f1_${i}_2_${o}.json`)).flags);
const h={};const g={};
for(const f of fl){const r=two(f.ID,f.t1,f.who,f.t2);f.home=r.home;f.over=r.over;f.stuck=r.stuck;f.ok=r.log.length===2&&r.log[1][6];f.jobs=r.s.counts;h[r.home+(r.over?'':'!')]=(h[r.home+(r.over?'':'!')]||0)+1;
 const k=`first ${f.ID} second ${f.who} dir ${f.d2} home ${r.home}`;const e=g[k]??={n:0,t1:[9,0],x1:[999,0],t2:[99,0],x2:[999,0]};e.n++;for(const q of ['t1','x1','t2','x2']){e[q][0]=Math.min(e[q][0],f[q]);e[q][1]=Math.max(e[q][1],f[q]);}}
fs.writeFileSync('f3.json',JSON.stringify(fl));console.log(fl.length,'home hist',JSON.stringify(h));for(const k in g)console.log(k,JSON.stringify(g[k]));
// for each first-Build x: seconds of second-Build time that pass, per second builder
const w={};for(const f of fl.filter(f=>f.home>=8))(w[f.ID+' x'+f.x1]??={})[f.who]=((w[f.ID+' x'+f.x1][f.who])||0)+1;
let o='';for(const k in w)o+=k+' frames '+JSON.stringify(w[k])+'\n';fs.writeFileSync('f3_windows.txt',o);
console.log('first-Build places with a pass:',Object.keys(w).length);
for(const f of fl.filter(f=>f.home===9).slice(0,400).filter((_,i)=>i%12==0))console.log(f.ID,f.t1,f.x1,'|',f.who,f.t2,f.x2,f.y2,f.d2,f.home);
