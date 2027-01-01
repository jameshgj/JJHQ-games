// plays the level's own demo.js at once (no tap delay) and prints what happens: usage node watch.mjs [every seconds] [until]
import fs from 'node:fs';
const C='/home/claude/work/critter/', R=await import(C+'engine/rules.js');
const d=(process.env.LEVEL_DIR||C+'levels/waiting-pit')+'/';
const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin')),script=(await import(d+'demo.js')).default;
const every=+(process.argv[2]||5), until=+(process.argv[3]||200);
const s=R.createGame(level,cells,(t,e)=>{const T=s=>s.toFixed(1); if(t==='lost')console.log(T(now()),'LOST',e.how,Math.round(e.x),Math.round(e.y)); if(t==='landed'&&e.drop>30)console.log(T(now()),'#'+e.lem.id,'fell',Math.round(e.drop),'to',Math.round(e.lem.x),Math.round(e.lem.y)); if(t==='digStopped')console.log(T(now()),'#'+e.lem.id,'stopped',e.why,Math.round(e.lem.x),Math.round(e.lem.y)); if(['stuck','passed','hopeless','over'].includes(t))console.log(T(now()),t);});
function now(){return s?.time??0}
const used=new Set();let next=every;
while(!s.over&&s.time<until){
  script.forEach((a,i)=>{if(used.has(i))return;const b=s.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&a.when(l,s));if(!b)return;used.add(i);const ok=a.release?R.release(s,b):R.give(s,b,a.job);console.log(s.time.toFixed(1),'TAP',a.key,'#'+b.id,b.x.toFixed(1),Math.round(b.y),b.dir>0?'right':'left',ok?'':'REFUSED '+s.refusal.text)});
  R.step(s,1/30);
  if(s.time>=next){next+=every;console.log(s.time.toFixed(0)+'s home '+s.home+' | '+s.lems.filter(b=>b.alive).map(b=>b.id+':'+b.state+' '+Math.round(b.x)+','+Math.round(b.y)+(b.dir>0?'>':'<')).join('  '))}
}
console.log('END home',s.home,'lost',s.lost,'time',s.time.toFixed(1),s.endReason||'');
