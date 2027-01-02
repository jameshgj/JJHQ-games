import fs from 'node:fs';
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const dir='/home/claude/work/critter/levels/blue-ice/';
const level=JSON.parse(fs.readFileSync(dir+'level.json')); const cells=new Uint8Array(fs.readFileSync(dir+'mask.bin'));
const row=(s,y,a,b)=>{let o='';for(let x=a;x<b;x++){const c=y*480+x;o+=s.grid.solid[c]?(s.grid.hard[c]?'I':'s'):'.'}return o};
for(const [X,D,T] of [[384.6,1,14],[385,1,14],[380,-1,22.2],[377,-1,30.4]]){
  const s=createGame(level,cells);
  while(s.time<T) step(s,1/30);
  const b=s.lems.filter(l=>l.alive).sort((p,q)=>Math.abs(p.x-X)-Math.abs(q.x-X))[0]; b.dir=D; b.x=X;
  const ok=give(s,b,'slant'); console.log(X,D,'y',b.y,ok?'taken':s.refusal.code);
  for(let f=0;f<90;f++){ step(s,1/30); if(f%6===0&&f<40) console.log('  ',b.state,b.x.toFixed(1),b.y.toFixed(1),s.counts.slant); }
  for(let y=298;y<=311;y++) console.log('  ',y,row(s,y,362,402));
}
