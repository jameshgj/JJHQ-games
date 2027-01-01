// 1. own solutions, film timing and plain timing, all versions: events with their times, ground, count
import {V,NAMES,load,game,hash,slim,DT,AUTO_SPEED,TAP_SLOW,TAP_AT,nextTap} from './lib.mjs';import {createHash} from 'node:crypto';
function run(R,L,film,dt){const ev=[];let s;s=game(R,L,(t,d)=>{ev.push([t,s?+s.time.toFixed(4):0,t==='say'?s?.say:slim(t,d)]);});s.script={};let now=0,tap=null;
 while(!s.over&&s.time<400){if(film){now+=1000/30;if(tap){if(now-tap.at>TAP_AT.done){tap.release?R.release(s,tap.b):R.give(s,tap.b,tap.job);tap=null;}}else{const n=nextTap(s,L.script);if(n)tap={...n,at:now};}
   R.step(s,DT*AUTO_SPEED*(tap?TAP_SLOW:1));}
  else{const n=nextTap(s,L.script);if(n)n.release?R.release(s,n.b):R.give(s,n.b,n.job);R.step(s,dt);}
  if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);}
 return {ev,g:hash(s),home:s.home,lost:s.lost,t:+s.time.toFixed(3),waves:s.lems.filter(b=>b.wave>0).map(b=>b.id)};}
for(const n of NAMES){const L=await load(n);for(const [lab,film,dt] of [['film',1],['1/30',0,1/30],['1/60',0,1/60],['.05',0,.05]]){const o={};for(const k in V)o[k]=run(V[k],L,film,dt);
 const line=(q)=>`${q.home}/${q.lost} ${q.t} ${q.g} waver ${q.waves}`;const same=(a,b)=>JSON.stringify(a.ev)===JSON.stringify(b.ev);
 // without the wave: drop say/passed/over/times after the first exit
 const core=(q)=>JSON.stringify(q.ev.filter(e=>!['say','passed','over','guardsOnly','stuck','hopeless'].includes(e[0])));
 console.log(n.padEnd(17),lab.padEnd(5),'| r0',line(o.r0),'| rB',line(o.rB),'| r0=r3',same(o.r0,o.r3),'rA=rB',same(o.rA,o.rB),'r3~rA but words',core(o.r3)===core(o.rA),'events',o.rB.ev.length);}}
