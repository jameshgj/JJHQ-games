// c: a Guard on the k-th lemming coming back, at every 2 units of its walk; home counts by stretch of ground
// usage: node c.mjs <buildX> [k...]
import {R,level,make,clone,DT,until,run,end,kind,give,onFloor} from './l.mjs';
const bx=+process.argv[2];const s0=make();until(s0,s=>s.lems[0]&&s.lems[0].x>=bx);if(!give(s0,0,'build'))throw s0.refusal.text;
console.log('build by #0 at x',s0.lems[0].x.toFixed(0),'t',s0.time.toFixed(1));
for(const k of (process.argv[3]||'1,2,3,4').split(',').map(Number)){
  const s=clone(s0);until(s,s=>s.lems[k]&&s.lems[k].dir<0&&onFloor(s.lems[k]));
  const turnT=s.time,turnX=s.lems[k].x;const rows=[];let last=1e9,lastT=turnT;
  while(s.lems[k].alive&&s.lems[k].state==='walk'&&s.lems[k].dir<0){const x=s.lems[k].x;
    if(x<=last-2){last=x;const c=clone(s);const ok=give(c,k,'guard');const lostAt=c.lost;const e=ok&&end(c);rows.push([x,ok?e.home:'ref',+s.time.toFixed(1)]);}
    R.step(s,DT);}
  if(!rows.length){console.log("#"+k,"never comes back");continue;}const merged=[];for(const [x,h,t] of rows){const l=merged.at(-1);if(l&&l.h===h){l.x1=x;l.t1=t;}else merged.push({h,x0:x,x1:x,t0:t,t1:t});}
  console.log('#'+k,'turns at x',turnX.toFixed(0),'t',turnT.toFixed(1),'last tap x',rows.at(-1)[0].toFixed(0),'t',rows.at(-1)[2],'walk back',(rows.at(-1)[2]-turnT).toFixed(1),'s:',merged.map(m=>`x ${m.x0.toFixed(0)}..${m.x1.toFixed(0)} -> ${m.h} (t ${m.t0}-${m.t1})`).join(' | '));
}
