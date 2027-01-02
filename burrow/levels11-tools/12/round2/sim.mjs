import {level,fresh,step,give,DT,clone,nOpen} from './lib.mjs';
const demo=(await import((process.env.D||'/home/claude/work/critter/levels/blue-ice')+'/demo.js')).default;
const s=fresh(), used=new Set(), log=[];
while(!s.over&&s.time<300){ step(s,DT); for(const e of demo) if(!used.has(e.key)){ const b=s.lems.find(b=>b.alive&&e.when(b,s)); if(b&&give(s,b,e.job)){used.add(e.key); log.push(e.key+'@'+b.x.toFixed(0)+' t='+s.time.toFixed(1));} } }
console.log('home',s.home,'lost',s.lost,'t',s.time.toFixed(3),log.join(' | '));
