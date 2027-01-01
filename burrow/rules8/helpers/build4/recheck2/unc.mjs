import fs from 'node:fs';import {NEW} from './lib.mjs';
let a=[];for(const l of ['level1','long-way-round','home-before-dark'])for(const b of JSON.parse(fs.readFileSync('out/B2_'+l+'.json')))if(b.c.includes('unclear'))a.push({l,...b});
const cl={};for(const b of a){const br=b.br;const k=b.l+' '+(b.o.face===undefined?'no face within reach':br.g>=400?'brute bores 400+':br.g>=190?'brute 190+':br.stop?'brute stopped '+br.stop+' <190':br.left?'brute sliver':'brute small,out')+' | '+b.code+' | forced '+(typeof b.force==='string'?'same':JSON.stringify(b.force));cl[k]=(cl[k]||0)+1;}
console.log(a.length);console.table(cl);
const r=NEW.createRandom(77);const p=[];while(p.length<15){const b=a[Math.floor(r()*a.length)];if(!p.includes(b))p.push(b);}
for(const b of p){console.log('\n##',b.l,b.seed,'t'+b.t,'at',b.x,b.y,b.dir,'|',b.o.why,b.o.x,b.o.y,'gap',b.o.gap,'face',b.o.face,b.o.stair?'stair':'','|',b.code,'| BR',JSON.stringify(b.br));
 const rows=b.pic.split('\n');const x0=Math.floor(Math.min(b.x,b.o.x))-25,cx=Math.floor(b.o.x)-Math.max(0,x0);for(const q of rows.slice(6,36).filter((_,i)=>i%2===1))console.log(q.slice(0,5)+q.slice(5).slice(Math.max(0,cx-22),cx+22));}
