// c, the stretch right of the burrow: Guard on returner k at x = p (> spawn). What it costs alone, and after the plain
// answer: the second Guard on the next one coming back past x 150, then tap the first guard.
import {R,level,make,clone,DT,until,run,end,kind,give,onFloor} from './l.mjs';
const bx=+process.argv[2];const s0=make();until(s0,s=>s.lems[0]&&s.lems[0].x>=bx);give(s0,0,'build');
for(const k of [1,2]){const s=clone(s0);until(s,s=>s.lems[k]&&s.lems[k].dir<0);const out=[];let last=1e9;
 while(s.lems[k].alive&&s.lems[k].state==='walk'&&s.lems[k].dir<0&&s.lems[k].x>level.spawn.x){const x=s.lems[k].x;if(x<=last-16){last=x;
   const c=clone(s);if(give(c,k,'guard')){const alone=end(clone(c)).home;const d=clone(c);
     let g=null;until(d,d=>(g=d.lems.find(l=>l.id!==k&&l.alive&&l.state==='walk'&&l.dir<0&&onFloor(l)&&l.x<=150&&l.x>100)),60);
     let h='-';if(g&&give(d,g.id,'guard')){run(d,d.time+0.5);if(d.lems[k].state==='guard')R.release(d,d.lems[k]);h=end(d).home;}
     out.push(Math.round(x)+':'+alone+'/'+h);}}
  R.step(s,DT);}
 console.log('returner',k,'guard at x (right of burrow): home alone / with 2nd guard:',out.join('  '));}
