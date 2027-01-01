// For given stairs: what becomes of the tunneller and of one who follows, and the picture of the cells round the stair's end
import fs from 'node:fs';import {pathToFileURL} from 'node:url';
const [B,name,places,draw]=process.argv.slice(2);const DT=1/30;const R=await import(pathToFileURL(B+'/engine/rules.js').href);
const d=B+'/levels/'+name+'/';const L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));L.jobs={...L.jobs,tunnel:9,build:9};const w=L.size.w;
for(const p of places.split(';')){const dir=p.includes('>')?1:-1,[x,y]=p.replace(/[<>]/,'').split(',').map(Number);
 const s=R.createGame(L,cells,()=>{});while(!s.lems[0])R.step(s,DT);s.spawned=10;s.nextSpawn=1e9;s.home=8;const steps=[];const lost=[];s.emit=(t,q)=>{if(t==='step')steps.push([q.i0,q.i1,Math.floor(q.top)]);if(t==='lost')lost.push(q.how+'@'+q.x.toFixed(0)+','+q.y.toFixed(0));};
 const b=s.lems[0];Object.assign(b,{x,y,dir,state:'walk',turn:0,land:0});R.give(s,b,'build');let k=0;while(b.state==='build'&&k++<800)R.step(s,DT);const n=steps.length,top=[b.x.toFixed(1),b.y];
 // what would walking on have done?
 const ok=R.give(s,b,'tunnel');const aim=b.aim&&[b.aim.x.toFixed(1),b.aim.y];for(let i=0;i<2500&&(b.aim||b.state==='tunnel'||i<2);i++)R.step(s,DT);const end=[b.x.toFixed(1),b.y,b.state],said=s.say;
 if(draw)pic(b.x);
 // the tunneller walks on for 20 s
 const f={...b,id:99,x,y,dir,state:'walk',aim:null,turn:0,land:0,alive:true,fall:0,through:false,t:0};s.lems=[b,f];let t=0,path=[],was='';while(t++<900&&(f.alive&&f.state!=='dead'))	{R.step(s,DT);const q=f.state;if(q!==was){path.push(q+'@'+f.x.toFixed(0)+','+f.y.toFixed(0));was=q;}}
 console.log(name,p,'top',top.join(),'twig',JSON.stringify(steps.slice(n)),'| tunnel',ok,'aim',aim,'ended',end.join(),'"'+said+'" | tunneller then',b.alive&&b.state!=='dead'?b.state+'@'+b.x.toFixed(0)+','+b.y:'lost','| follower',f.alive&&f.state!=='dead'?'lives':'lost',path.slice(0,9).join(' > '),'|',lost.join(' '));
 function pic(cx){const Y=b.y,x0=Math.floor(Math.min(+top[0],cx))-14,x1=Math.floor(Math.max(+top[0],cx))+24;for(let j=Y-26;j<=Y+22;j++){let r='';for(let i=x0;i<=x1;i++){const c=j*w+i;r+=i<0||i>=w?'|':s.grid.stair[c]?'=':s.grid.solid[c]?(s.grid.hard[c]?'H':'#'):s.grid.water[c]?'~':'.';}console.log(String(j).padStart(5),r);}}
}
