import {R,load,make,clone,DT} from './lib.mjs';import {policy,L} from './w8.mjs';
const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=232))R.step(s,DT);R.give(s,s.lems[0],'dig');while(!(s.lems[0].y>420&&s.lems[0].x>=+process.argv[2]&&s.lems[0].state==='walk'))R.step(s,DT);const t0=s.time;console.log('dig2 t',t0.toFixed(1),R.give(s,s.lems[0],'dig'));
for(let d=1;d<31;d+=2){const p=policy(s,d);console.log('delay',d,'home',p.home,'lost',p.lost,JSON.stringify(p.counts),'t',p.time.toFixed(0),p.stuck?'STUCK':'',p.home<8?p.lems.map(z=>z.state[0]+z.x.toFixed(0)+','+z.y.toFixed(0)).join(' '):'');}
