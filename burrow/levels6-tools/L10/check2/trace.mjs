// replay the best of a p1d/p1e file, printing who is where
import {R,F} from './lib.mjs';import {start,across} from './top.mjs';import fs from 'node:fs';
const g=JSON.parse(fs.readFileSync(process.argv[2])).best.g;const s=start();let b=0;const taps=g.taps.map(t=>({...t}));
while(s.time<45&&!(s.spawned===10&&across(s)+s.lost===10)){if(!b&&s.time>=g.bt){const l=s.lems[g.who];if(R.give(s,l,'build')){b=1;console.log('build',g.who,l.x.toFixed(1),s.time.toFixed(2));}}
 for(const t of taps)if(!t.done&&s.time>=t.t){const l=s.lems[t.id];const x=l?.x,y=l?.y,d=l?.dir;if(l&&l.alive&&l.state!=='dead'&&R.give(s,l,t.j)){t.done=1;t.l=l;t.from=s.time;console.log(t.j,t.id,x.toFixed(1),y,d,s.time.toFixed(2),'left',s.counts.dig);}else if(s.time>t.t+1.5)t.done=1;}
 R.step(s,F);for(const t of taps)if(t.l&&t.l.state!=='dig'){console.log('  dig of',t.id,'over after',(s.time-t.from).toFixed(2),'at',t.l.x.toFixed(1),t.l.y,t.l.state,t.l.dir,'digs left',s.counts.dig);t.l=null;}
 if(b===1&&!s.lems.some(l=>l.state==='build')){console.log('stair over',s.time.toFixed(2));b=2;}}
console.log('across',across(s),'lost',s.lost,JSON.stringify(s.d));
