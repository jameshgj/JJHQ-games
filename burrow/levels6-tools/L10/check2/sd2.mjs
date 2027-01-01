// What does a Dig given on the stair / its foot do? Build to lemming 0 at x>=BX, Guard right (first one back at x<146). One Dig (counts as an extra) to every walker with y<=300, 160<x<372,
if(process.env.NOKERB){const L=await import('./lib.mjs');for(let y=290;y<300;y++)for(let x=276;x<280;x++)L.cells[y*480+x]=0;}
// at every 2nd frame until 30 s; then the solution goes on. Reports taken taps, home counts, losses.
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
export const mkTop=(BX)=>(s,did)=>{if(!did.b){const l=s.lems[0];if(l&&l.x>=BX&&l.state==='walk'&&l.dir>0)if(R.give(s,l,'build'))did.b=1;}
 else if(!did.g){const l=s.lems.find(l=>l.alive&&l.dir<0&&l.state==='walk'&&l.x<146&&l.x>56&&Math.abs(l.y-300)<8);if(l&&R.give(s,l,'guard'))did.g=l.id+1;}};
if(process.argv[1].endsWith('sd2.mjs')){const ST=+(process.argv[3]||2),JOB=process.argv[4]||'dig';const out=[];
for(const BX of process.argv[2].split(',').map(Number)){const top=mkTop(BX),base=fresh(),did={};let k=0;const h={};let n=0;
 play((s,d)=>{top(s,d);if(s.time>30||k++%ST)return;for(const b of s.lems)if(b.alive&&b.state==='walk'&&b.y<=302&&b.x>160&&b.x<372){const c=clone(s);if(!R.give(c,c.lems[b.id],JOB))continue;n++;
   const r=play(top,{state:c,did:{...d},limit:200});const q=r.home+(r.over?'':r.stuck?'S':'open');h[q]=(h[q]||0)+1;if(r.home<10)out.push({BX,id:b.id,x:+b.x.toFixed(1),y:b.y,d:b.dir,t:+s.time.toFixed(2),home:r.home,over:r.over,deaths:r.deaths.slice(0,4)});}},{state:base,did,limit:32});
 console.log('build',BX,JOB,'taken',n,JSON.stringify(h));}
fs.writeFileSync(`sd_${JOB}_${process.argv[5]}.json`,JSON.stringify(out));fs.writeFileSync('stairdig.done','');}
