// d: wrong first Guard on lemming 0 at x = G1; second Guard on the first one coming back (lemming 1) at every 8 units of its walk;
// then the first guard is released (after WAIT s) and the first right-walker in the build window builds
import {R,level,make,clone,DT,until,run,end,kind,give,onFloor} from './l.mjs';
const WAIT=+(process.argv[2]||0.5);
function finishFrom(c,g1){let t=c.time+WAIT,built=false;while(!c.over&&c.time<120){
   if(!g1.done&&c.time>=t){const g=c.lems[0];if(g.state==='guard')R.release(c,g);g1.done=1;}
   if(g1.done&&!built){const b=c.lems.find(l=>l.alive&&l.state==='walk'&&l.dir>0&&onFloor(l)&&l.x>=310&&l.x<322);if(b&&R.give(c,b,'build'))built=true;}
   R.step(c,DT);if(built&&(c.guardsOnly||c.stuck))break;}return end(c);}
const all={};for(let G=214;G<=350;G+=8){const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=G);if(!give(s,0,'guard'))continue;
  until(s,s=>s.lems[1]&&s.lems[1].dir<0);const rows=[];let last=1e9;
  while(s.lems[1].alive&&s.lems[1].state==='walk'&&s.lems[1].dir<0){const x=s.lems[1].x;if(x<=last-8){last=x;const c=clone(s);if(give(c,1,'guard'))rows.push([Math.round(x),finishFrom(c,{}).home]);}R.step(s,DT);}
  const idle=(()=>{const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=G);give(s,0,'guard');let t;while(s.time<40&&!s.lost)R.step(s,DT);return s.time-0;})();
  console.log('guard1 at x',G,'first death t',idle.toFixed(1),'guard2 on #1 (x:home)',rows.map(r=>r.join(':')).join(' '));}
