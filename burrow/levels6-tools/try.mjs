// try.mjs <level> "job:id:cond" ... : give each in turn when its condition (on b) first holds; print the end
import fs from 'node:fs';
const C='/home/claude/work/critter/';
const {createGame,step,give,release}=await import(C+'engine/rules.js');
const [n,...acts]=process.argv.slice(2), d=C+'levels/'+n+'/';
const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));
const s=createGame(level,cells,(t,e)=>{if(t==='lost')console.log(' lost',s.time.toFixed(1),Math.round(e.x),Math.round(e.y))});
const list=acts.map(a=>{const [j,c]=a.split('|');return {j,f:new Function('b','s','return '+c),done:false}});
let i=0;
while(!s.over&&s.time<200){ const a=list[i]; if(a){const b=s.lems.find(b=>b.alive&&b.state!=='dead'&&a.f(b,s)); if(b){const ok=a.j==='release'?release(s,b):give(s,b,a.j);console.log(a.j,s.time.toFixed(1),'#'+b.id,Math.round(b.x),Math.round(b.y),b.dir,ok?'':s.refusal.code);i++;}} step(s,1/30);}
console.log('home',s.home,'lost',s.lost,s.lems.filter(b=>b.alive).map(b=>b.id+':'+b.state+' '+Math.round(b.x)+','+Math.round(b.y)).join('; '));
