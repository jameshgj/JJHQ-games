// Where does a stair meet a wall in the real levels with Build and Tunnel? For every ground place and both directions: lay a stair, then
// look at its end: is a wall within 24 of the lemming, how wide is the crack, what lies under it (ground how far down, water), is the wall cuttable at the
// stair's height and at the foot; and what the rules do with a Tunnel now.
import {R,load,make,clone,DT} from '/home/claude/work/out/check4/lib.mjs';
const names=process.argv.slice(2);
for(const name of names){const L=load(name);L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};const w=L.level.size.w,H=L.level.size.h;
 const tally={};const ex={};
 const s0=make(L);while(!s0.lems[0])R.step(s0,DT);
 // floors: every column, every y where ground top with 18 clear above
 const floors=[];for(let i=4;i<w-4;i+=3)for(let y=20;y<H-2;y++){if(!R.isGround(s0,i+0.5,y+0.5)||R.isGround(s0,i+0.5,y-0.5))continue;let ok=true;for(let k=1;k<=18;k++)if(R.isGround(s0,i+0.5,y-k+0.5)||R.isWater(s0,i+0.5,y-k+0.5)){ok=false;break;}if(ok)floors.push([i+0.5,y]);}
 let n=0;
 for(const [x,y] of floors)for(const dir of [1,-1]){const s=clone(s0);s.emit=()=>{};s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});
  if(!R.give(s,b,'build')||b.baked||b.aim)continue;let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);if(b.state!=='walk')continue;n++;
  const ty=b.y;let face=null;for(let d=0;d<=24;d++)if(R.isGround(s,b.x+dir*d,ty-10.5)){face=d;break;}
  if(face===null){tally['no wall within 24']=(tally['no wall within 24']||0)+1;continue;}
  // walk off the end
  const c=clone(s);c.emit=()=>{};const q=c.lems[0];let fell=0,st='';for(let i=0;i<400;i++){R.step(c,DT);if(q.state==='fall')fell=Math.max(fell,q.fall);if(q.state==='dead'||!q.alive){st='dies';break;}if(q.dir!==dir){st='turned';break;}if(q.state==='exit'){st='door';break;}}
  const low=q.y;
  const t=clone(s);t.emit=()=>{};const p=t.lems[0];const n0=t.counts.tunnel;const g=(z)=>{let m=0;for(let i=0;i<z.grid.solid.length;i++)m+=z.grid.solid[i]&&!z.grid.stair[i];return m;};const g0=g(t);
  const ok=R.give(t,p,'tunnel');let r;if(!ok)r='refused '+t.refusal.code;else{for(let i=0;i<900&&(p.aim||p.state==='tunnel'||i<2);i++)R.step(t,DT);const dug=g0-g(t);r=t.counts.tunnel===n0?'given back':dug<200?'SLIVER':'tunnelled';}
  const key=(st||'?')+(fell>1?' after a drop':' on the stair')+' | '+r;tally[key]=(tally[key]||0)+1;(ex[key]??=[]).push(x+','+y+(dir>0?'>':'<')+' top '+b.x.toFixed(0)+','+ty+' face '+face+' fell '+fell.toFixed(0)+' low '+low);
 }
 console.log(name,'stairs',n);for(const k of Object.keys(tally).sort((a,b)=>tally[b]-tally[a])){console.log('  ',tally[k],k);if(ex[k])console.log('       ',ex[k].filter((_,i)=>i%Math.ceil(ex[k].length/5)===0).join(' ; '));}
}
