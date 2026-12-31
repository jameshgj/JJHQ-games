// the Level 9 sweep rows marked "spare 0": is there a way back by hand? (second Guard on the first one heading for the shaft,
// the misplaced guard released at various moments, then the level's own tunnel and slant)
import {R,load,make,clone,DT} from '/home/claude/work/out/check4/lib.mjs';
const L=load('long-way-round');
const on=(b,y)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<8;
function run(s,{rel,gx}){const t0=s.time;let g2=false,released=false;const wrong=s.lems.find(b=>b.wrong);
 while(!s.over&&s.time<250){
  if(!g2){const b=s.lems.find(b=>b.state==='walk'&&b.dir<0&&Math.abs(b.y-360)<14&&b.x<=gx&&b.x>54);if(b)g2=R.give(s,b,'guard');}
  if(rel!==null&&!released&&s.time>=t0+rel&&wrong.state==='guard'){released=R.release(s,wrong);}
  if(s.counts.tunnel===2){const b=s.lems.find(b=>on(b,360)&&b.dir>0&&b.x>=332&&b.x<352);if(b)R.give(s,b,'tunnel');}
  if(s.counts.slant===2){const b=s.lems.find(b=>on(b,470)&&b.dir<0&&b.x<425&&b.x>330);if(b)R.give(s,b,'slant');}
  if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);
  R.step(s,DT);
  if(s.stuck){const gs=s.lems.filter(b=>b.alive&&b.state==='guard');if(!gs.length)break;for(const b of gs)R.release(s,b);}}
 return s.home;}
for(const [dir,x] of [[1,176],[1,191],[1,256],[1,280],[1,320],[-1,245],[-1,280],[-1,299]]){
 const s=make(L);let built=false,got=null,prev={};
 while(s.time<60&&!got){R.step(s,DT);const l0=s.lems[0];if(l0&&!built&&l0.x>=196&&x>=196)built=R.give(s,l0,'build');
  got=s.lems.find(b=>b.state==='walk'&&!b.aim&&b.dir===dir&&prev[b.id]!==undefined&&(prev[b.id]-x)*(b.x-x)<=0&&b.y<372);
  for(const b of s.lems)prev[b.id]=b.x;}
 if(!got){console.log(dir,x,'nobody there');continue;}
 if(!R.give(s,got,'guard')){console.log(dir,x,'refused');continue;}got.wrong=true;
 let best={h:-1};const wins=[];
 for(const rel of [null,0.3,1,2,3,5,8])for(const gx of [150,130,100,70]){const c=clone(s);c.lems.forEach((b,i)=>b.wrong=s.lems[i].wrong);const h=run(c,{rel,gx});if(h>best.h)best={h,rel,gx};if(h>=8)wins.push((rel===null?'keep':'release '+rel+'s')+'/x'+gx+'='+h);}
 console.log('wrong Guard',dir>0?'R':'L','x',x,'lem',got.id,'t',s.time.toFixed(1),'best',best.h,'(release',best.rel,'s, second Guard at x',best.gx+')','winning ways',wins.length,wins.slice(0,3).join(' '));
}
