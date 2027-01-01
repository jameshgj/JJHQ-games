// a-c: ac.mjs level buildX lipX yFloor : first Build by lemming 0 at buildX; Guard on n-th returning lemming at each x of its walk back; optionally release at end
import {R,load,make,clone,DT} from './lib.mjs';import {toEnd} from './tree.mjs';
const [n,bx,lip,y]=[process.argv[2],...process.argv.slice(3,6).map(Number)];const L=load(n);
const mode=process.argv[6]||'';
// after the guard: long-way-round needs tunnel+slant; policy continues with demo-like taps
export function rest(s,L){const nm=L.name;const on=(b,yy)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-yy)<8;
 while(!s.over&&s.time<250){R.step(s,DT);
  if(nm==='long-way-round'){
   if(s.counts.tunnel===2){const b=s.lems.find(b=>on(b,360)&&b.dir>0&&b.x>=332&&b.x<352);if(b)R.give(s,b,'tunnel');}
   if(s.counts.slant===2){const b=s.lems.find(b=>on(b,470)&&b.dir<0&&b.x<425&&b.x>330);if(b)R.give(s,b,'slant');}}
  if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);
  if(s.stuck){const g=s.lems.filter(b=>b.alive&&b.state==='guard');if(!g.length)break;for(const b of g)R.release(s,b);}}
 return s;}
if(process.argv[1].endsWith('ac.mjs')){
const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=bx))R.step(s,DT);const ok=R.give(s,s.lems[0],'build');console.log('build at',s.lems[0].x.toFixed(1),'t',s.time.toFixed(1),ok);
const order=[];const rows={};const died=[];
{const e=rest(clone(s),L);console.log('no guard at all ->',e.home,'home',e.lost,'lost',e.stuck?'stuck':'')}
let next=0;while(s.time<40){for(const b of s.lems)if(b.alive&&b.dir<0&&b.state==='walk'&&Math.abs(b.y-y)<14&&!order.includes(b.id)){order.push(b.id);rows[b.id]={t0:s.time,x0:b.x,seg:[]};}
 if(s.time>=next){next=s.time+0.1;for(const id of order){const b=s.lems[id];const r=rows[id];if(!b.alive||b.state!=='walk'||b.dir>0||Math.abs(b.y-y)>14)continue;const c=clone(s);if(!R.give(c,c.lems[id],'guard')){continue;}const e=rest(c,L);const last=r.seg.at(-1);if(last&&last.h===e.home&&last.l===e.lost){last.x1=b.x;last.t1=s.time;}else r.seg.push({h:e.home,l:e.lost,x0:b.x,x1:b.x,t0:s.time,t1:s.time});}}
 const l=s.lost;R.step(s,DT);if(s.lost>l)died.push(s.time.toFixed(1));if(s.hopeless)break;}
order.slice(0,5).forEach((id,i)=>{const r=rows[id];console.log(`#${i+1} back = lemming ${id}, turned at x ${r.x0.toFixed(0)} t ${r.t0.toFixed(1)}`);for(const g of r.seg)if(g.t1-g.t0>=0.2||g.h<8)console.log(`    x ${g.x0.toFixed(0)}..${g.x1.toFixed(0)} (${(g.t1-g.t0).toFixed(1)} s) ${g.h} home ${g.l} lost`);});
console.log('shaft deaths at',died.join(' '),'lip',lip);}
