// look.mjs <level> [t1,t2,...] : lemming positions at those times while the demo plays, and the ground as a PGM
import fs from 'node:fs';
const C='/home/claude/work/critter/';
const {createGame,step,give,release}=await import(C+'engine/rules.js');
const [name,times='5,15,30,60',out]=process.argv.slice(2);
const d=C+'levels/'+name+'/';
const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));
const script=(await import(d+'demo.js')).default;
const s=createGame(level,cells,(t,e)=>{if(t==='lost')console.log('  lost',s.time.toFixed(1),Math.round(e.x),Math.round(e.y),e.how);}),used=new Set();
const want=times.split(',').map(Number);
for(let k=0;s.time<want[want.length-1]&&!s.over;k++){
  for(let i=0;i<script.length;i++){const a=script[i]; if(used.has(i))continue; const b=s.lems.find(x=>x.alive&&(!a.release||x.state==='guard')&&a.when(x,s)); if(b){const ok=a.release?release(s,b):give(s,b,a.job); used.add(i); console.log('  tap',a.key,s.time.toFixed(1),'#'+b.id,Math.round(b.x),Math.round(b.y),b.dir,ok?'':s.refusal.code);}}
  step(s,1/30);
  if(want.some(w=>s.time>=w&&s.time<w+1/30)) console.log('t='+s.time.toFixed(0),'home',s.home,s.lems.filter(b=>b.alive).map(b=>b.id+':'+b.state[0]+' '+Math.round(b.x)+','+Math.round(b.y)+(b.dir>0?'>':'<')).join('  '));
}
if(out){const{w,h}=level.size,g=s.grid,buf=Buffer.alloc(w*h);for(let i=0;i<w*h;i++)buf[i]=g.wood[i]?120:g.water[i]?60:g.hard[i]&&g.solid[i]?150:g.solid[i]?220:0;
 for(const b of s.lems.filter(b=>b.alive))for(let y=b.y-30;y<b.y;y++)for(let x=b.x-4;x<b.x+4;x++)buf[Math.floor(y)*w+Math.floor(x)]=90;
 fs.writeFileSync(out,Buffer.concat([Buffer.from(`P5 ${w} ${h} 255\n`),buf]));}
