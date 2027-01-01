// Every stair one can build on a level (each floor place, both ways), a Tunnel given at its top: what the rules before and after do.
// Usage: node survey.mjs <before critter> <after critter> <level> [list: a class to list the places of]
import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const [A,B,name,list]=process.argv.slice(2);const DT=1/30;
const RA=await import(pathToFileURL(A+'/engine/rules.js').href),RB=await import(pathToFileURL(B+'/engine/rules.js').href);
const d=B+'/levels/'+name+'/';const L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));L.jobs={...L.jobs,tunnel:9,build:9};
const w=L.size.w,H=L.size.h;const mk=(R)=>{const s=R.createGame(L,cells,()=>{});while(!s.lems[0])R.step(s,DT);s.spawned=10;s.nextSpawn=1e9;s.home=8;return s;};
const s0=mk(RA);const copy=(s)=>({...s,emit:()=>{},grid:Object.fromEntries(Object.entries(s.grid).map(([k,v])=>[k,v.slice()])),lems:s.lems.map(l=>({...l,aim:l.aim&&{...l.aim}})),seen:new Set(s.seen),counts:{...s.counts}});
const ground=(z)=>{let m=0;for(let i=0;i<z.grid.solid.length;i++)m+=z.grid.solid[i]&&!z.grid.stair[i];return m;};
const one=(R,x,y,dir)=>{const s=copy(s0);const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});if(!R.give(s,b,'build')||b.baked||b.aim)return null;let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);if(b.state!=='walk')return null;
 let face=null;for(let q=0;q<=24;q++)if(R.isGround(s,b.x+dir*q,b.y-10.5)){face=q;break;}if(face===null)return {cls:'no wall'};
 const n0=s.counts.tunnel,g0=ground(s),top=[Math.round(b.x),b.y],stair=s.grid.stair.slice();const ok=R.give(s,b,'tunnel');let cls;if(!ok)cls='refused '+s.refusal.code;else{for(let i=0;i<1500&&(b.aim||b.state==='tunnel'||i<2);i++)R.step(s,DT);const dug=g0-ground(s);let cut=0;stair.forEach((v,c)=>{if(v&&!s.grid.stair[c])cut++;});cls=s.counts.tunnel===n0?'given back':dug<100?'SLIVER '+dug:'tunnelled'+(cut?' (stair cut)':'');
  if(cls==='tunnelled'){const f={...b,id:99,x,y,dir,state:'walk',aim:null,turn:0,land:0,alive:true,fall:0,through:false,t:0};s.lems=[b,f];const end=b.x;let t=0;while(f.alive&&f.state!=='dead'&&(f.x-end)*dir<=2&&t++<1200)R.step(s,DT);cls+=!f.alive||f.state==='dead'?' follower lost':t>=1200?' follower held':'';}}
 return {cls,face,top};};
const t={};const ex={};
for(let i=4;i<w-4;i+=3)for(let y=20;y<H-2;y++){const x=i+0.5;if(!RA.isGround(s0,x,y+0.5)||RA.isGround(s0,x,y-0.5))continue;let ok=true;for(let k=1;k<=18;k++)if(RA.isGround(s0,x,y-k+0.5)||RA.isWater(s0,x,y-k+0.5)){ok=false;break;}if(!ok)continue;
 for(const dir of [1,-1]){const a=one(RA,x,y,dir),b=one(RB,x,y,dir);if(!a||!b||b.cls==='no wall')continue;const k=(a.cls+' -> '+b.cls).replace(/SLIVER \d+/g,'SLIVER');t[k]=(t[k]||0)+1;(ex[k]??=[]).push(x+','+y+(dir>0?'>':'<')+(b.top?' top '+b.top.join():'')+' face '+b.face);}}
console.log(name);for(const k of Object.keys(t).sort((p,q)=>t[q]-t[p])){console.log('  ',t[k],k);if(list&&k.includes(list))console.log('      ',ex[k].filter((_,i)=>i%Math.ceil(ex[k].length/14)===0).join(' ; '));}
