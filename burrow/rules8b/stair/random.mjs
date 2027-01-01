// 3,000 Tunnels given to walkers on stairs of First Snow, Level 9 and Level 10: a stair built from a random floor place, a walker
// who takes it (up from the builder's place, or down from its top), the Tunnel at a random one of its moments on the stair.
// GAME=<folder> picks the copy. node random.mjs [per level] [seed]
import {R,load,make,clone,DT} from './lib.mjs';
const per=+(process.argv[2]||1000),seed=+(process.argv[3]||1);
const total={};const add=(t,k)=>t[k]=(t[k]||0)+1;
for(const name of ['level1','long-way-round','home-before-dark']){
 const L=load(name);L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};const w=L.level.size.w,H=L.level.size.h;
 const s0=make(L);while(!s0.lems[0])R.step(s0,DT);
 const floors=[];for(let i=4;i<w-4;i++)for(let y=20;y<H-2;y++){if(!R.isGround(s0,i+0.5,y+0.5)||R.isGround(s0,i+0.5,y-0.5))continue;let ok=true;for(let k=1;k<=18;k++)if(R.isGround(s0,i+0.5,y-k+0.5)||R.isWater(s0,i+0.5,y-k+0.5)){ok=false;break;}if(ok)floors.push([i+0.5,y]);}
 const rnd=R.createRandom(seed*977+name.length),int=(n)=>Math.floor(rnd()*n);
 const tally={},ex={};let n=0;
 while(n<per){
  const [x,y]=floors[int(floors.length)],dir=rnd()<0.5?1:-1;
  const s=clone(s0);s.emit=()=>{};s.spawned=10;s.nextSpawn=1e9;const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});
  if(!R.give(s,b,'build')||b.baked||b.aim)continue;let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);if(b.state!=='walk'||!b.alive)continue;
  const down=rnd()<0.3;if(!down)Object.assign(b,{x,y,dir});else Object.assign(b,{dir:-dir});b.turn=0;b.land=0;
  // its moments on the stair
  const t=clone(s),on=[];t.emit=()=>{};const q=t.lems[0];
  for(let i=0;i<600&&q.alive&&q.state!=='dead'&&q.state!=='exit';i++){R.step(t,DT);if(q.state==='walk'&&R.isStair(t,q.x,q.y+0.5))on.push(i);}
  if(!on.length)continue;
  const at=on[int(on.length)];for(let i=0;i<=at;i++)R.step(s,DT);
  if(!(b.state==='walk'&&R.isStair(s,b.x,b.y+0.5)))continue;
  n++;
  const st=s.grid.stair.slice(),ground=()=>{let m=0;for(let i=0;i<s.grid.solid.length;i++)m+=s.grid.solid[i]&&!s.grid.stair[i];return m;};const g0=ground(),c0=s.counts.tunnel,from=b.x.toFixed(1)+','+b.y+(b.dir>0?'>':'<');
  const where=name+' built from '+x+','+y+(dir>0?'>':'<')+(down?' walking down':'')+' given at '+from;
  let key;
  // by my own reading: left alone, where is it last on a stair, and is there a wall ahead of that place?
  const look=()=>{const c=clone(s);c.emit=()=>{};const p=c.lems[0];const d=p.dir;let last={x:p.x,y:p.y},why='still on it';
   for(let i=0;i<900;i++){R.step(c,DT);if(!p.alive||p.state==='dead'){why='off';break;}if(p.dir!==d){why='turned';break;}if(p.state!=='walk'||!R.isStair(c,p.x,p.y+0.5)){why='off';break;}last={x:p.x,y:p.y};}
   let chest=null;for(let k=1;k<=24;k++)if(R.isGround(s,last.x+d*k,last.y-10.5)){chest=k;break;}
   if(chest===null)return 'no ground at chest height within 24 of where it leaves the stair';
   let i=Math.floor(last.x),empty=0;for(let n=0;n<200;n++,i+=d){let g=false,t=false;for(let k=0;k<=9;k++){if(R.isGround(s,i+0.5,last.y+k+0.5))g=true;else if(R.isStair(s,i+0.5,last.y+k+0.5))t=true;}if(g)break;if(!t)empty++;if(empty>14)return 'wall with no floor within 14 (hangs, or further off)';}
   const cx=last.x+d*chest;if(cx<12||cx>w-12)return "the level's side is what stands within 24";
   let hard=false;for(let k=chest;k<chest+8;k++)for(let r=1;r<=21;r++)if(R.isHard(s,last.x+d*k,last.y-r+0.5))hard=true;
   return 'crack '+(empty?'1-14':'0')+', chest ground within 24'+(hard?', ice/stone about':', snow')+', left '+why;};
  const ok=R.give(s,b,'tunnel');
  if(!ok){key='refused '+s.refusal.code;if(s.refusal.code==='noWall'||s.refusal.code==='nothing'){const o=clone(s);s.refusal=null;key+=' | '+look();}}
  else{let started=false;for(let i=0;i<1500&&(b.aim||b.state==='tunnel'||i<1);i++){R.step(s,DT);if(b.state==='tunnel')started=true;}
   const dug=g0-ground();let cut=0;for(let i=0;i<st.length;i++)cut+=st[i]&&!s.grid.stair[i];
   const hardWhy=s.say===R.REFUSAL.hard,edge=s.say===R.REFUSAL.edge;
   let ahead=false;for(let d=1;d<=8;d++)if(R.isGround(s,b.x+b.dir*d,b.y-10.5))ahead=true;
   if(s.counts.tunnel===c0)key='taken, given back';
   else key='taken, '+(dug<200?'sliver (<200 cells)':'full (200 cells or more)')+(hardWhy?', stopped on ice/stone':edge?', stopped at the edge':ahead?', WALL STILL IN FRONT':', out the far side')+(cut?' [stair cells cut]':'');
  }
  add(tally,key);add(total,key);(ex[key]??=[]).push(where);
 }
 console.log(name,n);for(const k of Object.keys(tally).sort((a,b)=>tally[b]-tally[a])){console.log('  ',tally[k],k);if(/sliver|FRONT|given back|cut/.test(k)||(process.env.SHOW&&/chest ground within/.test(k)))console.log('       ',ex[k].slice(0,4).join(' ; '));}
}
console.log('all');for(const k of Object.keys(total).sort((a,b)=>total[b]-total[a]))console.log('  ',total[k],k);
