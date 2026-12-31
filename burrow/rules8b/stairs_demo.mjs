// The stair cells a level's own demo lays, played exactly as tests/sim.mjs plays it. Usage: node stairs_demo.mjs <critter folder> <level>
// Prints: level, home, lost, time, how many pieces were laid, how many cells ever became stair, and a hash of (piece list + every stair cell in order laid).
import fs from 'node:fs';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const [root,name]=process.argv.slice(2);
const R=await import(pathToFileURL(root+'/engine/rules.js').href),P=await import(pathToFileURL(root+'/engine/replay.js').href),{settled}=await import(pathToFileURL(root+'/tests/lib/run.mjs').href);
const dir=root+'/levels/'+name+'/',level=JSON.parse(fs.readFileSync(dir+'level.json')),cells=new Uint8Array(fs.readFileSync(dir+'mask.bin')),script=(await import(pathToFileURL(dir+'demo.js').href)).default;
const h=crypto.createHash('sha256');let pieces=0,laid=0,s=null;const was=new Uint8Array(cells.length);
s=R.createGame(level,cells,(t,d)=>{if(t!=='step')return;pieces++;const now=[];for(let c=0;c<was.length;c++)if(s.grid.stair[c]&&!was[c]){was[c]=1;now.push(c);}laid+=now.length;h.update(JSON.stringify([d.i0,d.i1,d.j0,d.q,d.baked,now]));});
s.script={};const FRAME=1/30;let now=0,tap=null,rel=-Infinity;const left=()=>tap?.release||script.some(a=>a.release&&!s.script[a.key]);
while(!s.over&&!s.hopeless&&s.time<600){now+=FRAME*1000;if(tap){if(now-tap.at>P.TAP_AT.done){if(tap.release){R.release(s,tap.b);rel=s.time;}else R.give(s,tap.b,tap.job);tap=null;}}else{const n=P.nextTap(s,script);if(n)tap={...n,at:now};}
 R.step(s,FRAME*P.AUTO_SPEED*(tap?P.TAP_SLOW:1));if(!tap&&settled(s,left(),rel))R.finish(s);}
console.log(name,'home',s.home,'lost',s.lost,'time',s.time.toFixed(3),'pieces',pieces,'stair cells',laid,'hash',h.digest('hex').slice(0,16));
