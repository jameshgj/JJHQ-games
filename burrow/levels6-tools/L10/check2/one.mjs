// Build to lem 0 at bt, one Dig to lem id at t. prints across with & without; follow a lemming's turns
import {R,F} from './lib.mjs';import {start,across} from './top.mjs';
const [bt,id,t]=process.argv.slice(2).map(Number);
for(const w of [0,1]){const s=start();let b=0,d=0;const dir={},ev=[];while(s.time<45&&!(s.spawned===10&&across(s)+s.lost===10)){if(!b&&s.time>=bt)b=R.give(s,s.lems[0],'build');if(w&&!d&&s.time>=t)d=R.give(s,s.lems[id],'dig');R.step(s,F);
 for(const l of s.lems){if(l.alive&&dir[l.id]&&dir[l.id]!==l.dir&&l.x<330)ev.push(`${s.time.toFixed(1)}:#${l.id}@${l.x.toFixed(0)},${l.y}${l.dir>0?'>':'<'}`);dir[l.id]=l.dir;}}
 console.log(w?'WITH':'without','across',across(s),'digs',s.counts.dig,ev.join(' '));}
