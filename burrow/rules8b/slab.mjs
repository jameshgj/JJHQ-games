// How often would the wider idea of a tunnel's floor matter with no stair about? Tunnel given to walkers at random places on every level: ends at once over a thin floor?
import {R,load,make,clone,DT} from '/home/claude/work/out/check4/lib.mjs';
const all=['stand-guard','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark','dig-down','soft-landing'];
for(const name of all){const L=load(name);L.level={...L.level,jobs:{...L.level.jobs,tunnel:9}};const w=L.level.size.w,H=L.level.size.h;const s0=make(L);while(!s0.lems[0])R.step(s0,DT);
 let given=0,sliver=0;const ex=[];
 for(let i=4;i<w-4;i+=2)for(let y=20;y<H-2;y++){if(!R.isGround(s0,i+0.5,y+0.5)||R.isGround(s0,i+0.5,y-0.5))continue;let ok=true;for(let k=1;k<=18;k++)if(R.isGround(s0,i+0.5,y-k+0.5)||R.isWater(s0,i+0.5,y-k+0.5)){ok=false;break;}if(!ok)continue;
  for(const dir of [1,-1]){const s=clone(s0);s.emit=()=>{};s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x:i+0.5,y,dir,state:'walk',turn:0,land:0});let stop=false;s.emit=(t)=>{if(t==='digStopped')stop=true;};
   if(!R.give(s,b,'tunnel'))continue;given++;let k=0;while((b.aim||b.state==='tunnel')&&k++<2500)R.step(s,DT);
   // ended with the wall still in front of it and a floor under it?
   let wall=false,floor=false;for(let d=1;d<=8;d++)if(R.isGround(s,b.x+dir*d,b.y-10.5)&&!R.isHard(s,b.x+dir*d,b.y-10.5))wall=true;for(let q=0;q<=10;q++)if(R.isSolid(s,b.x,b.y+q+0.5))floor=true;
   if(!stop&&wall&&floor){sliver++;if(ex.length<6)ex.push(i+','+y+(dir>0?'>':'<')+' ended '+b.x.toFixed(0)+','+b.y);}}}
 console.log(name.padEnd(17),'tunnels taken',given,'ended with the wall in front and a floor under',sliver,ex.join(' ; '));}
