// B: random stairs, then a Tunnel, on both rules. usage: node B.mjs level tries seed0
import {NEW,OLD,DT,load,clone,oracle,tryIt,classify,st,sol} from './lib.mjs';
import fs from 'node:fs';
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
  const o=oracle(OLD,s,b.id);
  for(const [tag,R] of [['old',OLD],['new',NEW]]){const r=tryIt(R,s,b.id,o,dt);const c=classify(o,r);(T[c]??={old:0,new:0})[tag]++;
   if(tag==='new'){ if(r.ok&&r.sill){const k='gap '+o.gap+' laid '+r.sill.new/5;sills[k]=(sills[k]||0)+1;if(!r.ground||r.left)bad.push('SILL BUT NO BORE seed '+seed+' t'+s.time.toFixed(2)+' '+JSON.stringify({back:r.back,g:r.ground,busy:r.busy}));}
    if(!c.startsWith('right'))bad.push(c+' | seed '+seed+' t'+s.time.toFixed(2)+' lem '+b.id+(pool===near?' (ground)':'')+' at '+b.x.toFixed(1)+','+b.y+' dir '+b.dir+' | '+JSON.stringify({o,code:r.code,g:r.ground,st:r.stairgone,bored:r.bored,x:r.x,y:r.y,sill:r.sill,stop:r.stop,busy:r.busy,end:r.end}));}
  }}
}
console.log(name,'tries',tries,'games',games);console.table(T);console.log('sills',JSON.stringify(sills));
const by={};for(const b of bad){const k=b.split(' | ')[0].replace(/seed.*/,'');(by[k]??=[]).push(b);}for(const k in by)console.log('##',k,by[k].length,'\n   ',by[k].join('\n    '));
