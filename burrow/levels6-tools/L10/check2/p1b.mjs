// 1: can Dig or Tunnel do ANYTHING left of the pool or on the stair/block? For Build to lemming 0/1/2 at every 2nd frame, no Guard: at every frame
// every walker with y<310 and x<372 is offered Dig and Tunnel on the real state (counts refilled); every tap that is TAKEN is listed.
import {R,F,clone,fresh} from './lib.mjs';import fs from 'node:fs';
const base=fresh();let n=0,offers=0;const taken={};let fr=0,minlost=99;
while(base.time<9&&base.lost<3){if(fr++%2===0)for(const b of base.lems)if(b.alive&&b.state==='walk'){const s=clone(base);if(!R.give(s,s.lems[b.id],'build'))continue;n++;
  while(s.time<45&&s.lost<3&&!s.over){for(const l of s.lems)if(l.alive&&l.state==='walk'&&l.y<310&&l.x<372&&!l.aim)for(const j of ['dig','tunnel']){offers++;const x=l.x,d=l.dir,c0=s.counts[j];if(c0<1)s.counts[j]=1;
     const bx=s.lems.some(q=>q.state==='build');
     if(R.give(s,l,j)){const k=[j,d>0?'right':'left',Math.floor(x/20)*20,bx?'building':'built'].join();taken[k]=(taken[k]||0)+1;
      // follow it: does it hold up the lemming?
      l.aim=null;l.state='walk';l.dir=d;s.counts[j]=c0;}else s.counts[j]=c0;}
   R.step(s,F);}
  minlost=Math.min(minlost,s.lost);}
 R.step(base,F);}
const o={n,offers,minlost,taken};fs.writeFileSync('p1b.json',JSON.stringify(o));console.log(JSON.stringify(o));fs.writeFileSync('p1b.done','');
