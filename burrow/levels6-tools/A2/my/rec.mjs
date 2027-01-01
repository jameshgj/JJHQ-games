// every lost Guard row of the sweep, replayed, then answered plainly: second Guard on the next one coming back past x 150,
// then tap the first guard (and if no Build yet, the first right-walker at 300..330 builds)
import fs from 'node:fs';
import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
const rows=JSON.parse(fs.readFileSync('../hold-the-line_after.json')).filter(r=>r.tap==='guard'&&r.cls==='lost');
const out={};const bad=[];
for(const r of rows){const s=make();let built=false,first=null;
  while(s.time<60&&!first){
    if(r.mode!=='early'&&!built){const b=s.lems[0];if(b&&b.dir>0&&b.x>=312&&b.x<322)built=R.give(s,b,'build');}
    const c=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir===r.dir&&Math.abs(b.x-r.x)<1.5&&Math.abs(b.y-r.y)<3&&s.time>=r.t-0.3);
    if(c&&R.give(s,c,'guard'))first=c;else R.step(s,DT);}
  if(!first){bad.push(['not replayed',r.x,r.t]);continue;}
  let second=null,rel=false,tRel=0;
  while(!s.over&&s.time<90){
    if(!second){const g=s.lems.find(b=>b!==first&&b.alive&&b.state==='walk'&&b.dir<0&&onFloor(b)&&b.x<=150&&b.x>70);if(g&&R.give(s,g,'guard')){second=g;tRel=s.time+0.5;}}
    else if(!rel&&s.time>=tRel){if(first.state==='guard')R.release(s,first);rel=true;}
    if(!built){const b=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir>0&&onFloor(b)&&b.x>=300&&b.x<330);if(b&&R.give(s,b,'build'))built=true;}
    R.step(s,DT);if(rel&&built&&(s.stuck||s.guardsOnly))break;}
  end(s,200);const k=r.mode+' '+(s.home>=8?'win '+s.home:'still '+s.home);out[k]=(out[k]||0)+1;
  if(s.home<8)bad.push([r.mode,r.dir>0?'R':'L',r.x,r.y,r.t,s.home,first.id]);}
console.log('lost guard rows',rows.length,JSON.stringify(out));console.log(JSON.stringify(bad));
