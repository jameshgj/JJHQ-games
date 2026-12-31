// The same made room, the lemming set straight down on the stair at every tenth of a unit: where is stair cut now?
import fs from 'node:fs';
const root=process.argv[2];const R=await import(root+'/engine/rules.js');const out=[];let tried=0;
for(let x=110;x<=187;x+=0.1){const w=320,h=240,cells=new Uint8Array(w*h);const fill=(x0,y0,x1,y1,v)=>{for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++)cells[j*w+i]=v;};
 fill(0,100,w,180,1);fill(0,0,4,100,3);fill(w-4,0,w,100,3);
 const level={size:{w,h},total:1,need:1,jobs:{build:1,tunnel:1},spawn:{x:40,y:100,dir:1,first:0,every:1},backLimit:-14,door:{x:9999,y:0},text:{start:'',allHome:''}};
 const s=R.createGame(level,cells);s.spawned=1;const put=(x,y)=>{const b={id:s.lems.length,x,y,dir:1,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(b);return b;};
 const a=put(60,100);R.give(s,a,'build');while(a.state==='build')R.step(s,1/30);a.alive=false;
 for(let j=20;j<100;j++)for(let i=188;i<218;i++){s.grid.solid[j*w+i]=1;s.grid.stair[j*w+i]=0;}
 let y=40;while(!R.isSolid(s,x,y+0.5))y++;const n=()=>s.grid.stair.reduce((p,v)=>p+v,0);const b=put(x,y),was=n(),ok=R.give(s,b,'tunnel');if(!ok)continue;tried++;const walks=!!b.aim;
 for(let k=0;k<900&&(b.aim||b.state==='tunnel');k++)R.step(s,1/30);if(was-n())out.push([+x.toFixed(1),y,was-n(),walks]);}
console.log('taken',tried,'cut stair at',out.length,'places',out.length?'x '+out[0][0]+' to '+out.at(-1)[0]+' y '+[...new Set(out.map(o=>o[1]))]+' most cells '+Math.max(...out.map(o=>o[2])):'');
