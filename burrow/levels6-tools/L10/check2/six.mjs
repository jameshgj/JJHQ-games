// replay: Build to #1 at t 4.6556, one Dig to #5 at 11.36 on the stair, no Guard; whole level to the end. usage: six.mjs [file]
import {R} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
for(const f of process.argv.slice(2)){const g=JSON.parse(fs.readFileSync(f)).best.g;let b=0;const taps=g.taps.map(t=>({...t})),log=[];
const r=play((s,did)=>{if(!b&&s.time>=g.bt){const l=s.lems[g.who];b=R.give(s,l,'build');log.push(['build',l.id,+l.x.toFixed(1),+s.time.toFixed(2),b]);}
 for(const t of taps)if(!t.done&&s.time>=t.t){const l=s.lems[t.id];if(l&&l.alive&&l.x<372&&l.y<310&&R.give(s,l,t.j)){t.done=1;log.push([t.j,l.id,+l.x.toFixed(1),l.y,l.dir,+s.time.toFixed(2)]);}else if(s.time>t.t+1.5)t.done=1;}});
console.log(JSON.stringify({log,home:r.home,lost:r.lost,over:r.over,t:r.t,did:r.did,counts:r.s.counts}));}
