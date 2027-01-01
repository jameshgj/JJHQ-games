// one stair of diag2's survey: build it, draw the grid round its end, give the Tunnel and follow it
import {R,load,make,clone,DT} from './lib.mjs';
const [name,x,y,dir,half=30,tall=24]=process.argv.slice(2).map((v,i)=>i?+v:v);const L=load(name);L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};
const s=make(L);while(!s.lems[0])R.step(s,DT);s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});
R.give(s,b,'build');let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);
const draw=(s)=>{const w=s.level.size.w;const cx=Math.floor(b.x);for(let j=b.y-tall;j<b.y+14;j++){let row=String(j).padStart(4)+' ';for(let i=cx-half;i<=cx+half;i++){if(i<0||i>=w){row+='|';continue}const c=j*w+i;row+=s.grid.stair[c]?'=':s.grid.solid[c]?(s.grid.hard[c]?(s.grid.wood[c]?'w':'I'):'#'):s.grid.water[c]?'~':(i===cx&&j===b.y-1?'L':'.');}console.log(row);}};
console.log('lemming',b.x,b.y,b.dir);draw(s);
const ok=R.give(s,b,'tunnel');console.log('give',ok,s.refusal?.text,'aim',b.aim,'state',b.state);
if(ok){for(let i=0;i<900&&(b.aim||b.state==='tunnel');i++){R.step(s,DT);if(b.state==='tunnel'&&!s.started){s.started=1;console.log('tunnel starts at',b.x.toFixed(1),b.y);}}console.log('ends',b.x.toFixed(1),b.y,b.state);draw(s);}
