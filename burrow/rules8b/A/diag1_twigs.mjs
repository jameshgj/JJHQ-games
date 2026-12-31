// What stands where for each try of the checker's stair table (up-and-over): wall face at the lemming's height, crack, what is under the stair's end
import fs from 'node:fs';
const root=process.argv[2]||'/home/claude/work/out/rules8/game_before';
const R=await import(root+'/engine/rules.js');const {load,clone,DT}=await import('/home/claude/work/out/check3/lib.mjs');
const L=load('up-and-over');L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};
const ground=(s)=>{let n=0;for(let i=0;i<s.grid.solid.length;i++)n+=s.grid.solid[i]&&!s.grid.stair[i];return n;};
const h={},CUT=[];
for(let X=108;X<=200;X+=4){const s=R.createGame(L.level,L.cells,()=>{});s.deaths=[];s.maxDrop=0;while(!s.lems[0])R.step(s,DT);const b=s.lems[0];s.spawned=10;b.dir=-1;b.x=X;b.y=560;
 if(!R.give(s,b,'build')){console.log('X',X,'build refused',s.refusal.text);continue;}
 let k=0;while(b.state==='build'&&k++<2000)R.step(s,DT);
 // stair's end (lowest column with a stair cell), face of the wall at this height
 const w=s.level.size.w;let end=1e9;for(let j=0;j<s.level.size.h;j++)for(let i=0;i<w;i++)if(s.grid.stair[j*w+i])end=Math.min(end,i);
 const y=b.y;let face=null;for(let i=Math.floor(b.x);i>=0;i--)if(R.isGround(s,i,y-10.5)){face=i;break;}
 let low=y;while(!R.isGround(s,end-1,low+0.5)&&low<1000)low++;
 const rows=[];
 for(let n=0;n<14;n++){if(b.state==='walk'&&b.dir<0&&b.y<556){const c=clone(s);c.emit=()=>{};const q=c.lems[0],g0=ground(c),n0=c.counts.tunnel;const ok=R.give(c,q,'tunnel');let r;
   if(!ok)r='R';else{const aim=!!q.aim;for(let i=0;i<900&&(q.aim||q.state==='tunnel'||i<2);i++)R.step(c,DT);const dug=g0-ground(c);const lost=s.grid.stair.reduce((a,v)=>a+v,0)-c.grid.stair.reduce((a,v)=>a+v,0);if(dug>=200){CUT.push(lost);}r=(c.counts.tunnel===n0?'B':dug<200?'S':'T')+(aim?'w':'')+(dug);}
   rows.push(b.x.toFixed(1)+','+b.y+':'+r);h[r[0]]=(h[r[0]]||0)+1;}R.step(s,DT);}
 console.log('X',X,'q',b.q,'top y',y,'stair end col',end,'wall face col',face,'crack',end-face-1,'ground under end y',low,'|',rows.join(' '));}
console.log(JSON.stringify(h),'full tunnels',CUT.length,'of them cut stair cells',CUT.filter(v=>v>0).length,'most',Math.max(...CUT));
