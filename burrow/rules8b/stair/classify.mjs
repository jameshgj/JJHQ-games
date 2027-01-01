// diag2's survey again, but for every stair where a Tunnel at the top is refused (noWall) or SLIVER: why, by my own reading of the grid.
import {R,load,make,clone,DT} from './lib.mjs';
for(const name of process.argv.slice(2)){const L=load(name);L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};const w=L.level.size.w,H=L.level.size.h;
 const s0=make(L);while(!s0.lems[0])R.step(s0,DT);
 const floors=[];for(let i=4;i<w-4;i+=3)for(let y=20;y<H-2;y++){if(!R.isGround(s0,i+0.5,y+0.5)||R.isGround(s0,i+0.5,y-0.5))continue;let ok=true;for(let k=1;k<=18;k++)if(R.isGround(s0,i+0.5,y-k+0.5)||R.isWater(s0,i+0.5,y-k+0.5)){ok=false;break;}if(ok)floors.push([i+0.5,y]);}
 const tally={},ex={};const add=(k,e)=>{tally[k]=(tally[k]||0)+1;(ex[k]??=[]).push(e);};
 for(const [x,y] of floors)for(const dir of [1,-1]){const s=clone(s0);s.emit=()=>{};s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});
  if(!R.give(s,b,'build')||b.baked||b.aim)continue;let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);if(b.state!=='walk')continue;
  const ty=b.y;let face=null;for(let d=0;d<=24;d++)if(R.isGround(s,b.x+dir*d,ty-10.5)){face=d;break;}
  if(face===null)continue;
  const t=clone(s);t.emit=()=>{};const p=t.lems[0];const n0=t.counts.tunnel;const g=(z)=>{let m=0;for(let i=0;i<z.grid.solid.length;i++)m+=z.grid.solid[i]&&!z.grid.stair[i];return m;};const g0=g(t);
  const ok=R.give(t,p,'tunnel');let r;if(!ok)r='refused '+t.refusal.code;else{for(let i=0;i<900&&(p.aim||p.state==='tunnel'||i<2);i++)R.step(t,DT);const dug=g0-g(t);r=t.counts.tunnel===n0?'given back':dug<200?'SLIVER '+dug:'tunnelled';}
  if(r==='tunnelled'){ // does it end with the wall still in front: ground at chest height within 8 of where it ended
    let left=false;for(let d=1;d<=8;d++)if(R.isGround(t,p.x+dir*d,p.y-10.5))left=true;
    const hard=(()=>{for(let d=1;d<=8;d++)if(R.isHard(t,p.x+dir*d,p.y-10.5))return true;return false})();
    add('tunnelled'+(left?(hard?', stopped at ice/edge':', GROUND STILL AHEAD'):''),x+','+y+(dir>0?'>':'<')+' top '+b.x.toFixed(0)+','+ty+' end '+p.x.toFixed(0)+','+p.y+' '+p.state);continue;}
  // why: the columns ahead of the stair's last one, at the stair's height
  const cols=[];let i=Math.floor(b.x);const under=(i)=>{let tw=false;for(let k=0;k<=9;k++){if(R.isGround(s,i+0.5,ty+k+0.5))return 'G';if(R.isStair(s,i+0.5,ty+k+0.5))tw=true;}return tw?'t':'.';};
  while(under(i)==='t'&&i>0&&i<w-1)i+=dir;
  const end=i;let n=0;while(under(i)!=='G'&&n<80){if(under(i)==='.')n++;i+=dir;}
  const floorCol=i;let chest=null;for(let d=0;d<80;d++)if(R.isGround(s,end+dir*d+0.5,ty-10.5)){chest=d;break;}
  let hardAt=false;if(chest!==null)for(let d=chest;d<chest+2;d++)if(R.isHard(s,end+dir*d+0.5,ty-10.5))hardAt=true;
  // first thing ahead after the end: what is at the end column
  let cls;
  if(under(end)==='G')cls='ground right under the stair end';else if(n>14)cls='crack over 14 ('+(n>=80?'none':n>23?'far':'15-23')+')';else cls='crack '+n+' <=14';
  add(r+' | '+cls,x+','+y+(dir>0?'>':'<')+' top '+b.x.toFixed(0)+','+ty+' end col '+end+' crack '+n+' chest '+chest+(hardAt?' hard':'')+' face '+face);
 }
 console.log(name);for(const k of Object.keys(tally).sort((a,b)=>tally[b]-tally[a])){console.log('  ',tally[k],k);if(k!=='tunnelled')console.log('       ',ex[k].filter((_,i)=>i%Math.ceil(ex[k].length/6)===0).join(' ; '));}
}
