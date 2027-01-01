import fs from 'node:fs';
const root='/home/claude/work/critter', name=process.argv[2];
const R=await import(root+'/engine/rules.js'); const d=root+'/levels/'+name;
const level=JSON.parse(fs.readFileSync(d+'/level.json')), cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
const script=(await import(d+'/demo.js')).default;
for(const hold of [1,3,6]){
  const s=R.createGame(level,cells); const sent=[]; let g=null, rel=false, t0=0;
  while(!s.over&&s.time<300){
    if(!g){const b=s.lems.find(l=>l.alive&&l.state==='walk'&&l.id===0); if(b&&R.give(s,b,'guard')){g=b;t0=s.time;}}
    else if(!rel&&s.time>t0+hold) rel=R.release(s,g);
    script.forEach((a,i)=>{ if(sent[i])return; if(!rel&&!a.release)return;
      const b=s.lems.find(l=>l.alive&&(!a.release||l.state==='guard')&&(a.key==='build'? l.state==='walk'&&l.dir>0&&l.x>=(name==='long-way-round'?148:184)&&l.x<(name==='long-way-round'?164:200)&&Math.abs(l.y-level.spawn.y)<8 : a.when(l,s)));
      if(b&&(a.release?R.release(s,b):R.give(s,b,a.job))) sent[i]=true;});
    R.step(s,1/30);
  }
  console.log(name,'guard on first lemming, released after',hold,'s: home',s.home,'lost',s.lost);
}
