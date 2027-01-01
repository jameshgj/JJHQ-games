import {R,load,make,clone,DT} from './lib.mjs';
// up-and-over: a stair built left from x ~ X against the left wall (x 72), then a Tunnel to the walker at its top
const L=load('up-and-over');L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};
const g=(s)=>{let n=0;for(let i=0;i<s.grid.solid.length;i++)n+=s.grid.solid[i]&&!s.grid.stair[i];return n;};
for(let X=110;X<=190;X+=10){const s=make(L);while(!(s.lems[0]))R.step(s,DT);const b=s.lems[0];s.spawned=10;b.dir=-1;b.x=X;b.y=560;if(!R.give(s,b,'build')){console.log(X,s.refusal.text);continue;}
 while(b.state==='build')R.step(s,DT);const at=[b.x.toFixed(1),b.y,b.dir];
 const g0=g(s),ok=R.give(s,b,'tunnel');const aim=!!b.aim;let y0=null;for(let i=0;i<120;i++){R.step(s,DT);if(b.state==='tunnel')y0??=b.x;if(y0&&b.state!=='tunnel')break;}
 console.log('Build from',X,'builder ends',at.join(),'tunnel',ok?'taken':s.refusal.text,aim?'(walks to the wall)':'','-> now',b.state,b.x.toFixed(1),b.y.toFixed(1),'ground cells dug',g0-g(s),'tunnels left',s.counts.tunnel,'|',s.say);}
