// Search: random and guided games over the whole tray. Guard may be released at a random time. Args: seed games
import {R,level,cells,inCave} from './k.mjs';
const seed=+process.argv[2],N=+process.argv[3],rnd=R.createRandom(seed); const tally={},wins=[]; let pass=0,skip=0,anySkip=0;
for(let g=0;g<N;g++){ const s=R.createGame(level,cells),cave=new Set(),n=2+(rnd()<.6)+(rnd()<.3); const span=g%3===0?60:25;
  // jobs: a random multiset of the tray, each at a random time or a random (x,dir) target
  const pool=['guard','slant','slant']; for(let i=2;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  const taps=pool.slice(0,1+Math.floor(rnd()*3)).map(job=>({job,t:.6+rnd()*span,x:rnd()<.6?rnd()*380:null,d:rnd()<.5?1:-1}));
  const relT=rnd()<.3?rnd()*80:1e9; let used=[],i=0,lastOk=0,slow=rnd()<.5;
  while(!s.over&&!s.hopeless&&s.time<220){ 
    for(const a of taps){ if(a.done||s.time<a.t)continue; let c=s.lems.filter(b=>b.alive&&b.state==='walk'); if(a.x!==null)c=c.filter(b=>b.dir===a.d&&Math.abs(b.x-a.x)<3); if(!c.length)continue;
      const b=c[Math.floor(rnd()*c.length)]; if(R.give(s,b,a.job)){a.done=1;used.push(a.job);lastOk=s.time;} else if((a.n=(a.n||0)+1)>20)a.done=1; }
    if(s.guardsOnly||s.time>relT||(s.stuck&&s.lems.some(b=>b.state==='guard')))for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);
    R.step(s,1/30); for(const b of s.lems)if(b.alive&&b.state!=='dead'&&inCave(b))cave.add(b.id);
    if(s.stuck&&!s.lems.some(b=>b.alive&&b.state==='guard')&&taps.every(a=>a.done||s.time>a.t+40))break; }
  const nc=s.lems.filter(b=>!b.alive&&b.state==='exit'&&!cave.has(b.id)).length; if(nc)anySkip++;
  if(s.home>=8){pass++; const k=used.sort().join('+'); (tally[k]??=[0,0])[0]++; if(s.home===10)tally[k][1]++; if(nc){skip++;wins.push(g);} } }
console.log('seed',seed,'games',N,'passes',pass,'by jobs [pass, all ten]',JSON.stringify(tally),'passes with anyone not through cave',skip,'games with ANY lemming home not through cave',anySkip,wins.slice(0,5));
