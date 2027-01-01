import {NEW,S2,OLD,FORCE,ALL,load,clone,oracle,tryIt,classify,st,sol,hd,draw,brute} from './lib.mjs';
import fs from 'node:fs';
const WANT=(process.env.WANT||'').split(',').map(Number);
const [,,name,N,S0]=process.argv;const L=load(name);
L.level={...L.level,jobs:{...L.level.jobs,build:12,tunnel:9}};
const T={},bad=[];let tries=0,seed=+S0;const ref={};
while(tries<+N){seed++;const rnd=NEW.createRandom(seed);
 const s=NEW.createGame(L.level,L.cells,()=>{});let got=0;
 const dt=[1/60,1/30,1/20][seed%3];const nb=2+Math.floor(rnd()*6),bt=[...Array(nb)].map(()=>2+rnd()*50).sort((a,b)=>a-b);
 const gt=[...Array(3)].map(()=>3+rnd()*50).sort((a,b)=>a-b);
 let next=8+rnd()*8;
 while(!s.over&&s.time<110&&got<5&&tries<+N){NEW.step(s,dt);
  const w=s.lems.filter(b=>b.alive&&b.state==='walk'&&!b.aim);
  if(w.length&&bt.length&&s.time>bt[0]){bt.shift();const b=w[Math.floor(rnd()*w.length)];if(rnd()<0.35)b.dir=-b.dir;NEW.give(s,b,'build');}
  if(w.length&&gt.length&&s.time>gt[0]){gt.shift();const b=w[Math.floor(rnd()*w.length)];const j=['guard','slant','dig','glide'][Math.floor(rnd()*4)];NEW.give(s,b,j);}
  if(s.time<next)continue;
  const on=w.filter(b=>st(s,Math.floor(b.x),Math.floor(b.y+0.5)));
  const near=w.filter(b=>!on.includes(b)&&[...Array(25).keys()].some(k=>{for(let q=-3;q<10;q++)if(st(s,Math.floor(b.x+b.dir*(k+1)),Math.floor(b.y)-q))return true;return false;}));
  const pool=rnd()<0.25&&near.length?near:on;if(!pool.length)continue;
  const b=pool[Math.floor(rnd()*pool.length)];if(rnd()<0.35)b.dir=-b.dir;
  next=s.time+1.5+rnd()*6;tries++;got++;
  if(b.state!=='walk'||b.aim){ref['probe slip: '+b.state]=(ref['probe slip: '+b.state]||0)+1;continue;}
  const o=oracle(OLD,s,b.id);
  for(const [tag,R] of ALL){const r=tryIt(R,s,b.id,o,dt);if(WANT.includes(seed)&&(tag!=='x'))console.log(seed,s.time.toFixed(2),b.id,tag,r.ok?'ok':r.code,'g',r.ground,'all',r.all,'ret',r.returned,'end',r.x&&r.x.toFixed(1),r.y,r.end,'stop',r.stop,'busy',r.busy,'left',r.left);let c=classify(o,r);(T[c]??={old:0,snap2:0,snap3:0})[tag]++;
   if(tag==='snap3'&&!c.startsWith('right')){
     const f=tryIt(FORCE,s,b.id,o,dt),br=brute(s,b.id,o,NEW,dt);
     bad.push({c,seed,t:+s.time.toFixed(2),lem:b.id,x:+b.x.toFixed(1),y:b.y,dir:b.dir,state:b.state,ground:pool===near,o:{why:o.why,x:+o.x.toFixed(1),y:o.y,want:o.want,gap:o.gap,face:o.face,stair:o.stair,T:o.T},code:r.code,g:r.ground,all:r.all,stop:r.stop,end:r.end,ex:r.x&&+r.x.toFixed(1),ey:r.y,sill:r.sill?.cols,busy:r.busy,
      force:f.ok?{g:f.ground,ret:f.returned,left:f.left,stop:f.stop}:f.code,br,pic:draw(s,Math.floor(Math.min(b.x,o.x))-25,Math.floor(Math.max(b.x,o.x))+25,Math.floor(o.y)-24,Math.floor(o.y)+14,[b,{x:o.x,y:o.y}])});}
  }}
}
console.log(name,'tries',tries,JSON.stringify(ref));console.table(T);
fs.writeFileSync('out/x_'+name+'.json',JSON.stringify(bad));
