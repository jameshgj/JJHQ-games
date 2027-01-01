// Two sweeps of one level, row by row. Usage: node cmpsweep.mjs <before.json> <after.json>
import fs from 'node:fs';
const [A,B]=process.argv.slice(2).map(f=>JSON.parse(fs.readFileSync(f)));
const key=(r)=>[r.tap,r.mode,r.dir,r.x,r.y].join('|'),cls=(r)=>r.cls+(r.reason?': '+r.reason:'')+(r.spare?' ['+r.spare.replace(/spare \d+/,(s)=>s==='spare 0'?s:'spare ok')+']':'');
const count=(R)=>{const t={};for(const r of R){const k=r.tap+' '+r.cls;t[k]=(t[k]||0)+1;}return t;};
const a=count(A),b=count(B);console.log('rows',A.length,'->',B.length);
for(const k of [...new Set([...Object.keys(a),...Object.keys(b)])].sort())console.log('  ',k.padEnd(34),String(a[k]||0).padStart(5),'->',String(b[k]||0).padStart(5),(a[k]||0)===(b[k]||0)?'':'   *');
const m=new Map(A.map(r=>[key(r),r])),seen=new Set();const ch={};const ex={};let same=0;
for(const r of B){const p=m.get(key(r));seen.add(key(r));if(!p){const k=r.tap+': (no such row) -> '+cls(r);ch[k]=(ch[k]||0)+1;(ex[k]??=[]).push(r);continue;}
 if(cls(p)===cls(r)&&p.home===r.home){same++;continue;}const k=r.tap+': '+cls(p)+' '+p.home+' -> '+cls(r)+' '+r.home;ch[k]=(ch[k]||0)+1;(ex[k]??=[]).push(r);}
for(const r of A)if(!seen.has(key(r))){const k=r.tap+': '+cls(r)+' '+r.home+' -> (no such row)';ch[k]=(ch[k]||0)+1;(ex[k]??=[]).push(r);}
console.log('  the same row for row',same,'; changed:');for(const k of Object.keys(ch).sort((p,q)=>ch[q]-ch[p]))console.log('    ',ch[k],k,' e.g.',ex[k].slice(0,6).map(r=>r.mode+' '+r.x+','+r.y+(r.dir>0?'>':'<')).join('; '));
