import {V,lem,clone,draw,DT} from './lib.mjs';import {world} from './world.mjs';
const w=world(400317,{ice:.5,stairs:1+317%3});
for(const v of ['r0','r3','rA','rB'])for(const fr of [1/60,1/30,.05,.02]){const s=clone(w.s),b=lem(s,34.15033507347107,92,-1);const ev=[];s.emit=(q,d)=>{if(['dug','digStopped','tunnelling','woodCleared','say'].includes(q)&&ev.length<400)ev.push(q==='say'?s.say:q);};const ok=V[v].give(s,b,'slant');for(let k=0;k<600&&b.state==='slant';k++)V[v].step(s,fr);
 const m={};for(const e of ev)m[e]=(m[e]||0)+1;console.log(v,fr.toFixed(3),ok,s.refusal?.code,b.state,b.x.toFixed(2),b.y,s.counts.slant,JSON.stringify(m));if(v==='rB'&&fr===1/30)console.log(draw(s,0,50,80,112,[b]));}
