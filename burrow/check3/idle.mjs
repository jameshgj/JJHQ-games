import {R,load,make,DT} from './lib.mjs';
for(const n of ['level1','dig-down','stand-guard','turn-back','soft-landing','up-and-over','hold-the-line','two-ways-down']){const L=load(n),s=make(L);let t1,tH;const m=[];while(!s.over&&s.time<120&&!s.stuck){const l=s.lost;R.step(s,DT);if(s.lost>l){t1??=s.time;m.push(+s.time.toFixed(1));}if(s.hopeless)tH??=s.time;}
console.log(n,JSON.stringify(L.level.jobs),'first spawn',L.level.spawn.first,'first death',t1?.toFixed(1),'hopeless',tH?.toFixed(1),'stuck',s.stuck&&s.time.toFixed(0),'lost',s.lost,m.slice(0,4).join());}
