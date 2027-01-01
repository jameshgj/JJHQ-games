// two Builds, no Guard: first by lemming 0 at each X, second by any walker at any time (0.5 s) in the next 30 s
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load(process.argv[2]);let W=0,N=0,T=0;for(const X of process.argv[3].split(',').map(Number)){const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=X))R.step(s,DT);R.give(s,s.lems[0],'build');const one=rest(clone(s),L).home;let n=0,w=0,t=0;const pl={};const t0=s.time;
 while(s.time<t0+22&&!s.hopeless){for(let i=0;i<15;i++)R.step(s,DT);for(const q of s.lems){if(q.state!=='walk'||q.y<L.level.spawn.y-45||q.y>L.level.spawn.y+8)continue;const c=clone(s);if(!R.give(c,c.lems[q.id],'build'))continue;n++;const h=rest(c,L).home;if(h>=8){w++;const k=(q.dir>0?'R':'L')+Math.floor(q.x/40)*40;pl[k]=(pl[k]||0)+1;}if(h===10)t++;}}
 W+=w;N+=n;T+=t;console.log(L.name,'first',X,'alone',one,'second wins',w+'/'+n,'ten',t,JSON.stringify(pl));}
console.log('total',W+'/'+N,'ten',T);
