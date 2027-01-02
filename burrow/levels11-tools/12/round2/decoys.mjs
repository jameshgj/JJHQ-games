// each decoy as a player meets it: the job given there, then nothing else to the decoy: who goes in, who is hurt, when the game says stuck
import {fresh,step,give,DT,walker,nOpen} from './lib.mjs';
const demo=(await import('/home/claude/work/critter/levels/blue-ice/demo.js')).default;
const IN={A:(b)=>b.y>330&&b.y<=431&&b.x<92,B:(b)=>b.y>460&&b.y<=561&&b.x<76,C:(b)=>b.y>590&&b.x<200};
const CASE=[['A','dig',0,(b)=>b.y===300&&b.dir>0&&b.x>=55&&b.x<60],['A','slant',0,(b)=>b.y===300&&b.dir>0&&b.x>=55&&b.x<60],['B','tunnel',3,(b)=>b.y===560&&b.dir<0&&b.x<200],['C','dig',3,(b)=>b.y===560&&b.x>=120&&b.x<138],['C','slant',3,(b)=>b.y===560&&b.x>=120&&b.x<138]];
for(const [q,job,k,when] of CASE){ const s=fresh(), used=new Set(); let t0=null, inAt=new Set(), outAt=new Set(), stuck=null;
  while(!s.over&&s.time<200){ step(s,DT);
    for(const e of demo.slice(0,k)) if(!used.has(e.key)){ const b=s.lems.find(b=>b.alive&&e.when(b,s)); if(b&&give(s,b,e.job)) used.add(e.key); }
    if(t0===null&&nOpen(s)>=k){ const b=s.lems.find(b=>walker(b)&&when(b)); if(b&&give(s,b,job)) t0=s.time; }
    for(const b of s.lems){ if(!b.alive) continue; if(IN[q](b)) inAt.add(b.id); else if(inAt.has(b.id)&&b.state==='walk') outAt.add(b.id); }
    if(t0!==null&&stuck===null&&(s.stuck||s.hopeless)) stuck=s.time-t0; }
  console.log(q,job,'given at t',t0?.toFixed(1),'went in',inAt.size,'came out again',outAt.size,'lost',s.lost,'stuck said after',stuck?.toFixed(0),'s'); }
