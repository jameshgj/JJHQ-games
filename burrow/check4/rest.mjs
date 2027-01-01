import {R,DT} from './lib.mjs';
// after the guard: long-way-round needs tunnel+slant; policy continues with demo-like taps
export function rest(s,L){const nm=L.name;const on=(b,yy)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-yy)<8;
 while(!s.over&&s.time<250){R.step(s,DT);
  if(nm==='long-way-round'){
   if(s.counts.tunnel===2){const b=s.lems.find(b=>on(b,360)&&b.dir>0&&b.x>=332&&b.x<352);if(b)R.give(s,b,'tunnel');}
   if(s.counts.slant===2){const b=s.lems.find(b=>on(b,470)&&b.dir<0&&b.x<425&&b.x>330);if(b)R.give(s,b,'slant');}}
  if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);
  if(s.stuck){const g=s.lems.filter(b=>b.alive&&b.state==='guard');if(!g.length)break;for(const b of g)R.release(s,b);}}
 return s;}
