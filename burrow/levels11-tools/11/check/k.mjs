// Checker's own harness. taps: [{job, when(b,s)}], each used once, IN ORDER (i+1 waits for i to be tried) unless any:true.
import fs from 'node:fs';
const C='/home/claude/work/critter/', D=C+'levels/break-the-fall/';
export const R=await import(C+'engine/rules.js');
export const level=JSON.parse(fs.readFileSync(D+'level.json')), cells=new Uint8Array(fs.readFileSync(D+'mask.bin'));
export const walk=b=>b.alive&&b.state==='walk', top=b=>walk(b)&&b.y<384;
export const inCave=b=>b.y>=455&&b.y<=501&&b.x>=120&&b.x<380;
export function play(taps,{limit=300,rel='last',watch}={}){
  const s=R.createGame(level,cells), dead=[],land=[],log=[],stops=[]; const cave=new Set();
  s.emit=(t,e)=>{ if(t==='lost')dead.push({t:+s.time.toFixed(2),x:Math.round(e.x),y:Math.round(e.y),how:e.how});
    if(t==='landed'&&e.drop>12)land.push({id:e.lem.id,x:Math.round(e.lem.x),y:e.lem.y,drop:Math.round(e.drop)});
    if(t==='digStopped')stops.push({why:e.why,x:Math.round(e.lem.x),y:Math.round(e.lem.y),t:+s.time.toFixed(1)}); };
  const used=new Set(); let stuck=0,out1=null;
  while(!s.over&&s.time<limit){
    for(const[i,a]of taps.entries()){ if(used.has(i))continue;
      const b=s.lems.find(l=>l.alive&&l.state!=='dead'&&a.when(l,s)); 
      if(b){ const ok=a.release?R.release(s,b):R.give(s,b,a.job); used.add(i);
        log.push({job:a.job||'release',t:+s.time.toFixed(2),id:b.id,x:+b.x.toFixed(1),y:Math.round(b.y),dir:b.dir,ok,code:ok?'':s.refusal.code}); }
      if(!a.any&&!used.has(i))break; }
    // rel last: the guard is sent when only guards are out; stuck: also when the game says stuck
    if(s.guardsOnly||(rel==='stuck'&&s.stuck))for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);
    R.step(s,1/30); if(out1===null&&s.lems.length)out1=s.time;
    for(const b of s.lems)if(b.alive&&b.state!=='dead'&&inCave(b))cave.add(b.id);
    watch?.(s);
    if(s.stuck&&!(rel==='stuck'&&s.lems.some(b=>b.alive&&b.state==='guard'))){stuck=+s.time.toFixed(1);break;}
  }
  const homeIds=s.lems.filter(b=>!b.alive&&b.state==='exit').map(b=>b.id);
  return {home:s.home,lost:s.lost,left:level.total-s.home-s.lost,t:+s.time.toFixed(2),stuck,dead,land,log,stops,out1,cave,homeIds,noCave:homeIds.filter(i=>!cave.has(i)),counts:{...s.counts},s};
}
export const at=(x,dir,id)=>b=>top(b)&&b.dir===dir&&(id===undefined||b.id===id)&&(dir>0?b.x>=x&&b.x<x+6:b.x<=x&&b.x>x-6);
export const brief=r=>`home ${r.home} lost ${r.lost} left ${r.left} t ${r.t}${r.stuck?' STUCK':''} | taps ${r.log.map(l=>`${l.job}#${l.id}@${l.x},${l.y}${l.dir>0?'R':'L'} ${l.t}s ${l.ok?'ok':'REFUSED '+l.code}`).join('; ')} | stops ${r.stops.map(q=>`${q.why}@${q.x},${q.y}`).join(' ')}${r.dead.length?' | dead '+r.dead.map(d=>d.t+'s@'+d.x).join(' '):''}`;
