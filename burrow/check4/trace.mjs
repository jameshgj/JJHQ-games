import {R,load,make,DT} from './lib.mjs';
const L=load('long-way-round'),s=make(L);while(!(s.lems[0]&&s.lems[0].x>=234.2))R.step(s,DT);R.give(s,s.lems[0],'build');let lx=0;const w=s.grid.wood,W=480;let last='';
for(let i=0;i<300;i++){const l=s.lost;R.step(s,DT);const b=s.lems[0];const k=b.state+b.q;if(k!==last){console.log(s.time.toFixed(2),b.state,b.q,b.x.toFixed(1),b.y.toFixed(1),s.say||'');last=k;}if(s.lost>l)console.log('lost',s.deaths.at(-1),s.time.toFixed(1));if(s.lost>2)break;}
for(let y=336;y<372;y+=2)console.log(y,Array.from({length:70},(_,i)=>{const x=232+i;return R.isWater(s,x,y)?'~':R.isStair(s,x,y)?'=':R.isGround(s,x,y)?'#':'.'}).join(''));
