import {R,load,make,DT} from './lib.mjs';import {toEnd} from './tree.mjs';
const L=load('hold-the-line');
for(const X of [362,363,364,366,372.5,373,373.5,374,382.5,383]){const s=make(L);let g0=0,b=null;while(!s.over&&s.time<40){R.step(s,DT);const l=s.lems[0];if(!l)continue;if(!g0&&l.x>=240){R.give(s,l,'build');g0=1;}
 if(g0===1){const g=s.lems.find(b=>b.dir<0&&b.x<185&&b.state==='walk'&&b.y>430&&b.y<450);if(g){R.give(s,g,'guard');g0=2;}}
 if(!b&&l.y>434&&l.x>=X&&l.state==='walk'){b=[l.x.toFixed(1),l.y];R.give(s,l,'build');}}
 // run on
 const seen={};for(let i=0;i<1200;i++){R.step(s,DT);for(const q of s.lems)if(q.alive&&q.state==='walk'){const k=q.id;(seen[k]??=[999,0,999,0]);seen[k][0]=Math.min(seen[k][0],Math.round(q.x));seen[k][1]=Math.max(seen[k][1],Math.round(q.x));if(q.x>395){seen[k][2]=Math.min(seen[k][2],Math.round(q.y));seen[k][3]=Math.max(seen[k][3],Math.round(q.y));}}}
 // stair pieces in the door room
 let xs=[];for(let i=340;i<450;i++)for(let j=380;j<445;j++)if(s.grid.stair[j*480+i]){xs.push([i,j]);break;}
 console.log('build at',b,'home',s.home,'stair',xs.length?xs[0]+' .. '+xs.at(-1):'none','walkers x range / y range near door',JSON.stringify(Object.values(seen).slice(0,3)));}
