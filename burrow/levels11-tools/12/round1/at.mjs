// play the demo; at the first moment a walker is at (x,y,dir) after `after` taps, give job; say what the lemming then does
import fs from 'node:fs';
import {createGame, step, give} from '/home/claude/work/critter/engine/rules.js';
const dir='/home/claude/work/critter/levels/blue-ice/';
const level=JSON.parse(fs.readFileSync(dir+'level.json')); const cells=new Uint8Array(fs.readFileSync(dir+'mask.bin'));
const script=(await import(dir+'demo.js')).default;
const [job,X,Y,D,after,skip]=[process.argv[2],+process.argv[3],+process.argv[4],+process.argv[5],+process.argv[6],process.argv[7]];
const s=createGame(level,cells); s.script={}; const sent={}; let done=null;
for(let f=0;f<30*60;f++){
  if(!done && Object.keys(sent).length>=after){ const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&Math.abs(l.x-X)<1.5&&Math.abs(l.y-Y)<4&&l.dir===D);
    if(b){ const ok=give(s,b,job); console.log('give',job,'t',s.time.toFixed(1),b.id,b.x.toFixed(1),b.y,b.dir,ok?'TAKEN':s.refusal.code, JSON.stringify(b.aim)); done=b; } }
  for(const a of script){ if(sent[a.key]||a.key===skip) continue; const b=s.lems.find(l=>l.alive&&a.when(l,s)); if(b&&give(s,b,a.job)){sent[a.key]=1; console.log(' demo',a.key,s.time.toFixed(1),b.id,b.x.toFixed(1),b.y);} }
  step(s,1/30);
  if(done && f%15===0 && done.alive && done.tr!==done.state+Math.round(done.y)){ done.tr=done.state+Math.round(done.y); console.log('   ',s.time.toFixed(1),done.state,done.x.toFixed(1),done.y,done.dir, done.aim?'aim '+done.aim.x:'' , 'say', s.say, JSON.stringify(s.counts)); }
}
