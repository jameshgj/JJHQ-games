// Builds that begin LEFT of the burrow, walking right (only possible after a wrong first Guard): x 140..162 by 1; no other tap but the solution. Who is lost, and is the stair whole?
import {R} from './lib.mjs';import {play} from './full.mjs';
for(let BX=145;BX<=163;BX++){let g1=0,g2=0,rt=0,bt=0,who;const r=play(s=>{const l0=s.lems[0];if(!g1){if(l0&&l0.x>=180)g1=R.give(s,l0,'guard');return;}
  if(!g2){const l=s.lems.find(l=>l.alive&&l.id>0&&l.state==='walk'&&l.dir<0&&l.x<=90);if(l&&R.give(s,l,'guard'))g2=s.time;return;}
  // wait until every one is out and nobody is right of the builder but guard 1: build first, send guard 1 when the stair is done
  if(!bt&&s.spawned===10){const l=s.lems.find(l=>l.alive&&l.id&&l.state==='walk'&&l.dir>0&&l.x>=BX&&l.x<BX+1.5);if(l&&R.give(s,l,'build')){bt=s.time;who=l;}}
  if(bt&&!rt&&who.state!=='build'){R.release(s,l0);rt=1;}},{limit:140});
 console.log(BX,'home',r.home,'lost',r.lost,JSON.stringify(r.deaths.slice(0,3)));}
