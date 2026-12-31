// No Guard, both Builds: Build 1 to lemming ID at every STRIDE-th frame, then Build 2 to EVERY walking lemming at EVERY frame after it.
// Also: at each of those moments, is a Dig or a Tunnel taken by anyone left of the far bank (x<292)? (recorded, not followed)
// usage: f1.mjs <id> <stride> <offset> ; flags every play with <=2 lost after the top phase
import {R,F} from './lib.mjs';import {start,cl,run,across} from './top.mjs';import fs from 'node:fs';
const [ID,ST,OFF]=process.argv.slice(2).map(Number),tag=`f1_${ID}_${ST}_${OFF}`;
let n=0,first=0;const hist={},flags=[],best=[],acc={};
const base=start();let k=0;
while(base.time<9&&base.lost<3){const b0=base.lems[ID];
 if(b0&&b0.alive&&b0.state==='walk'&&k++%ST===OFF){const s=cl(base);
  if(R.give(s,s.lems[ID],'build')){first++;const t1=s.time,x1=b0.x;
   while(s.lost<3&&s.time<45){
    for(const b of s.lems)if(b.alive&&b.state==='walk'){
     if(b.x<292)for(const j of ['dig','tunnel']){const sv={...b},c=s.counts[j];
      if(R.give(s,b,j)){const key=j+' x'+Math.floor(b.x/10)*10+' y'+Math.floor(b.y/5)*5+' d'+b.dir+(b.aim?' aim':'');acc[key]=(acc[key]||0)+1;Object.assign(b,sv);s.counts[j]=c;}}
     const c=cl(s);if(!R.give(c,c.lems[b.id],'build'))continue;n++;run(c);
     const L=c.lost;hist[L]=(hist[L]||0)+1;
     if(L<3)flags.push({ID,t1:+t1.toFixed(3),x1:+x1.toFixed(1),who:b.id,t2:+s.time.toFixed(3),x2:+b.x.toFixed(1),y2:b.y,d2:b.dir,lost:L,across:across(c),t:+c.time.toFixed(1)});}
    R.step(s,F);}}}
 R.step(base,F);}
fs.writeFileSync(tag+'.json',JSON.stringify({ID,first,n,hist,acc,flags}));fs.writeFileSync(tag+'.done','');
console.log(tag,'first builds',first,'plays',n,'hist',JSON.stringify(hist),'flags',flags.length);
