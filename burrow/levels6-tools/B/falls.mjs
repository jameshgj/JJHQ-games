import fs from 'node:fs';
const root='/home/claude/work/critter';
const R=await import(root+'/engine/rules.js');
for(const name of ['long-way-round','home-before-dark']){
  const d=root+'/levels/'+name;
  const level=JSON.parse(fs.readFileSync(d+'/level.json')), cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
  const script=(await import(d+'/demo.js')).default;
  const s=R.createGame(level,cells); const sent=[]; let max=0;
  s.emit=(t,e)=>{ if(t==='landed') max=Math.max(max,e.drop); };
  while(!s.over&&s.time<300){ script.forEach((a,i)=>{ if(sent[i])return; const b=s.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&a.when(l,s)); if(b&&(a.release?R.release(s,b):R.give(s,b,a.job))) sent[i]=true;}); if(s.guardsOnly)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b); R.step(s,1/30);}
  console.log(name,'home',s.home,'time',s.time.toFixed(3),'longest fall',Math.round(max));
}
