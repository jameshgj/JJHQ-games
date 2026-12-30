// twin.mjs <level> <y> <dir> <xfrom> <xto> : from which x does a tunnel given there go through the wall
import fs from 'node:fs';
const C='/home/claude/work/critter/';
const {createGame,step,give,isSolid}=await import(C+'engine/rules.js');
const [n,y,dir,a,b]=process.argv.slice(2), d=C+'levels/'+n+'/';
const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));level.need=0;
const out=[];
for(let x=+a;x<=+b;x+=0.5){const s=createGame(level,cells);s.spawned=10;
 const l={id:0,x,y:+y,dir:+dir,state:'walk',ph:0,t:0,turn:0,land:0,wave:0,fall:0,glide:false,gliding:false,alive:true,lane:0,v:24,aim:null};s.lems.push(l);
 while(!isSolid(s,x,l.y+0.5))l.y++; while(isSolid(s,x,l.y-0.5))l.y--; if(!give(s,l,'tunnel')){out.push(x+':'+s.refusal.code);continue;} let st=0; while(l.state==='tunnel'&&st++<900)step(s,1/30); out.push(x+':'+(Math.abs(l.x-x)>45?'THRU':Math.round(Math.abs(l.x-x))));}
console.log(out.join('  '));
