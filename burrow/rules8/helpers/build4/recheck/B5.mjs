// B: random stairs, then a Tunnel, on both rules. usage: node B.mjs level tries seed0
import {NEW,OLD,DT,load,clone,oracle,tryIt,classify,st,sol} from './lib.mjs';
import fs from 'node:fs';
const SEC=await import('/home/claude/work/out/rules8/snap2/critter/engine/rules.js');
const rows=[];
const [,,name,N,S0]=process.argv;const L=load(name);
L.level={...L.level,jobs:{...L.level.jobs,build:12,tunnel:9}};
const T={},bad=[],sills={};let tries=0,seed=+S0,games=0;const why={};
while(tries<+N){seed++;games++;const rnd=NEW.createRandom(seed);
 const s=NEW.createGame(L.level,L.cells,()=>{});let got=0;
 const dt=[1/60,1/30,1/20][seed%3];const nb=2+Math.floor(rnd()*6),bt=[...Array(nb)].map(()=>2+rnd()*50).sort((a,b)=>a-b);
 // some guards turn the band both ways; some dig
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
  if(process.env.T&&seed===+process.env.T.split(':')[0]&&+s.time.toFixed(2)===+process.env.T.split(':')[1]&&b.id===+process.env.T.split(':')[2]){
   const {dump}=await import('./dump2.mjs');dump(s,b.id,oracle(OLD,s,b.id),SEC,NEW,clone,dt);process.exit(0);}
  const o=oracle(OLD,s,b.id);
  const out={};
  for(const [tag,R] of [['old',OLD],['second',SEC],['mine',NEW]]){const r=tryIt(R,s,b.id,o,dt);const c=classify(o,r);(T[c]??={old:0,second:0,mine:0})[tag]++;
   out[tag]={c,ok:r.ok,code:r.code,g:r.ground,left:r.left,sill:!!r.sill,back:r.returned&&r.ok,stop:r.stop};}
  // the floor under the face the checker's test saw: of its first 9 columns, how many are solid ten rows below the feet
  let floor=null;if(o.face!=null){floor=0;for(let k=0;k<9;k++)if(sol(s,Math.floor(o.face)+(o.dir>0?k:-1-k),Math.floor(o.y)+10))floor++;}
  rows.push({seed,t:+s.time.toFixed(2),lem:b.id,at:[+b.x.toFixed(1),b.y,b.dir],o:{x:+o.x.toFixed(1),y:o.y,want:o.want,face:o.face,gap:o.gap},floor,...out});
 }}
console.log(name,'tries',tries,'games',games);console.table(T);console.log('sills',JSON.stringify(sills));
fs.writeFileSync('rows_'+name+'.json',JSON.stringify(rows));
