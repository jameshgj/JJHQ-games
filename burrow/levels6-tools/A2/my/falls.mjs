const R=await import('/home/claude/work/critter/engine/rules.js');import fs from 'node:fs';
for(const n of ['hold-the-line','two-ways-down']){const d='/home/claude/work/critter/levels/'+n+'/';const level=JSON.parse(fs.readFileSync(d+'level.json')),cells=new Uint8Array(fs.readFileSync(d+'mask.bin'));const sc=(await import(d+'demo.js')).default;
 const s=R.createGame(level,cells);let max=0;s.script={};s.emit=(t,x)=>{if(t==='landed')max=Math.max(max,x.drop);};const sent=[];
 while(!s.over&&s.time<200){for(let i=0;i<sc.length;i++){const a=sc[i];if(sent[i])continue;const b=s.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&a.when(l,s));if(b&&(a.release?R.release(s,b):R.give(s,b,a.job)))sent[i]=1;}R.step(s,1/30);}
 console.log(n,'home',s.home,'longest safe fall',max.toFixed(0),'t',s.time.toFixed(1));}
