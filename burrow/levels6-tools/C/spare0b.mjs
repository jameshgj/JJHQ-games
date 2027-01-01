// the two "early" rows (Guard given to the first lemming at x 176 / 191, before the Build): release it, Build, Guard, finish
import {R,load,make,clone,DT} from '/home/claude/work/out/check4/lib.mjs';
const L=load('long-way-round');const on=(b,y)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<8;
for(const x of [176,191]){const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=x))R.step(s,DT);R.give(s,s.lems[0],'guard');const wins=[];let n=0;
 for(const rel of [0.3,1,2,3,5])for(const bx of [170,185,196,210,222]){const c=clone(s);const t0=c.time;let rl=false,b1=false,g=false;
  while(!c.over&&c.time<250){
   if(!rl&&c.time>=t0+rel)rl=R.release(c,c.lems[0]);
   if(rl&&!b1){const b=c.lems.find(b=>on(b,360)&&b.dir>0&&b.x>=bx&&b.x<bx+4);if(b)b1=R.give(c,b,'build');}
   if(!g){const b=c.lems.find(b=>b.state==='walk'&&b.dir<0&&Math.abs(b.y-360)<14&&b.x<146&&b.x>54);if(b)g=R.give(c,b,'guard');}
   if(c.counts.tunnel===2){const b=c.lems.find(b=>on(b,360)&&b.dir>0&&b.x>=332&&b.x<352);if(b)R.give(c,b,'tunnel');}
   if(c.counts.slant===2){const b=c.lems.find(b=>on(b,470)&&b.dir<0&&b.x<425&&b.x>330);if(b)R.give(c,b,'slant');}
   if(c.guardsOnly)for(const b of c.lems)if(b.alive&&b.state==='guard')R.release(c,b);
   R.step(c,DT);
   if(c.stuck){const gs=c.lems.filter(b=>b.alive&&b.state==='guard');if(!gs.length)break;for(const b of gs)R.release(c,b);}}
  n++;if(c.home>=8)wins.push('release '+rel+'s, Build x'+bx+' = '+c.home);}
 console.log('early Guard at x',x,': winning',wins.length,'of',n,wins.slice(0,4).join(' | '));}
