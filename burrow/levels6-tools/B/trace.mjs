import fs from 'node:fs';
const root='/home/claude/work/critter', name=process.argv[2], gx=+process.argv[3];
const R=await import(root+'/engine/rules.js');
const d=root+'/levels/'+name;
const level=JSON.parse(fs.readFileSync(d+'/level.json')), cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
const script=(await import(d+'/demo.js')).default;
const s=R.createGame(level,cells); const sent=[]; let given=false; const hist=new Map();
s.emit=(t,e)=>{ if(t==='lost') console.log('lost',e.how,e.x.toFixed(1),e.y.toFixed(1)); };
while(!s.over && s.time<120 && s.lost<1){
  if(!given){const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&l.dir>0&&Math.abs(l.x-gx)<1&&l.y<305&&sent[0]); if(b){given=R.give(s,b,'guard'); console.log('guard at',b.x.toFixed(1),b.y,s.time.toFixed(1));}}
  script.forEach((a,i)=>{ if(sent[i]||a.key==='guard'||a.release)return; const b=s.lems.find(l=>l.alive&&a.when(l,s)); if(b&&R.give(s,b,a.job)) sent[i]=true;});
  R.step(s,1/30);
  for(const b of s.lems) if(b.alive){ const h=hist.get(b.id)||hist.set(b.id,[]).get(b.id); h.push([s.time.toFixed(1),Math.round(b.x),Math.round(b.y),b.dir,b.state]); }
}
const dead=s.lems.find(b=>b.state==='dead'||b.how);
if(dead){const h=hist.get(dead.id); console.log('lem',dead.id, h.filter((r,i)=>i%10==0||i>h.length-12).slice(-60).map(r=>r.join(' ')).join('\n'));}
