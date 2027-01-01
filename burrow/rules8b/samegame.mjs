// Do two sets of rules play the same fuzz games, but for the words? Every give of 300 games a level, its answer and the whole state after it, hashed.
import fs from 'node:fs';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const [A,B]=process.argv.slice(2);const levels=['level1','long-way-round','home-before-dark'];
async function run(root,name){const R=await import(pathToFileURL(root+'/engine/rules.js').href);const d=root+'/levels/'+name+'/',L=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));const out=[];const words={};
 for(let g=0;g<300;g++){const rnd=R.createRandom(9000+g);const s=R.createGame({...L,jobs:{...L.jobs,tunnel:6,build:6}},cells,()=>{});const h=crypto.createHash('sha1');let n=0;
  while(!s.over&&s.time<90){if(rnd()<0.03&&s.lems.length){const b=s.lems[Math.floor(rnd()*s.lems.length)],job=rnd()<0.45?'build':rnd()<0.8?'tunnel':['dig','guard','slant'][Math.floor(rnd()*3)];const ok=R.give(s,b,job);n++;h.update(ok?'y':'n');if(!ok)words[s.refusal.code]=(words[s.refusal.code]||0)+1;}
   R.step(s,1/30);if(Math.floor(s.time*30)%15===0)h.update(JSON.stringify([s.counts,s.lems.map(l=>[l.state,+l.x.toFixed(4),l.y,l.dir,l.alive])]));}
  out.push(h.digest('hex'));}
 return {out,words};}
for(const l of levels){const a=await run(A,l),b=await run(B,l);console.log(l,'games the same',a.out.filter((x,i)=>x===b.out[i]).length,'of',a.out.length,'| refusals',JSON.stringify(a.words),'->',JSON.stringify(b.words));}
