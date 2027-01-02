// a lemming from gap2 must never fall on through decoy C: open gap2 every way, then cut C at every moment, and watch every landing
import {P,JOBS,DT,clone,fresh,nOpen,give,step,settle,walker,finishWith,level} from './lib.mjs';
const C=+process.argv[2];
let base=fresh(); // bring to two openings (gap1, wall1)
const upTo=(s,k)=>{ const demo=[['dig',1,(b)=>b.y===300&&b.dir>0&&b.x>=371&&b.x<376],['tunnel',2,(b)=>b.y===430&&b.dir<0&&b.x<340&&b.x>300]]; for(const [j,n,w] of demo){ while(nOpen(s)<n){ const b=s.lems.find(b=>walker(b)&&w(b)); if(b) give(s,b,j); step(s,DT); } } return s; };
upTo(base,2);
const starts=[]; { const c=clone(base), seen=new Set(); for(let f=0;f<60*30;f++){ step(c,DT); for(const b of c.lems) if(walker(b)&&Math.abs(b.y-430)<5&&b.x>140&&b.x<190) for(const j of ['dig','slant']){ const key=j+Math.round(b.x/3)+b.dir; if(seen.has(key)) continue; const e=clone(c); if(!give(e,e.lems[b.id],j)) continue; const g=clone(e); settle(g); if(nOpen(g)<3) continue; seen.add(key); starts.push(e); } } }
let runs=0,max=0,lost=0,cut=0;
for(const st of starts){ const c=clone(st), seen=new Set();
  for(let f=0;f<30*30;f++){ step(c,DT); if(f%3) continue; for(const b of c.lems) if(walker(b)&&Math.abs(b.y-560)<5&&b.x>C-14&&b.x<C+40) for(const j of ['dig','slant']){ const key=j+Math.round(b.x/3)+b.dir+','+Math.floor(f/30); if(seen.has(key)) continue; seen.add(key); const e=clone(c); if(!give(e,e.lems[b.id],j)) continue; cut++;
      e.emit=(t,d)=>{ if(t==='landed') max=Math.max(max,d.drop); }; for(let i=0;i<40*30&&!e.over;i++) step(e,DT); runs++; lost+=e.lost; } } }
console.log('C lid',C,'ways gap2 opened',starts.length,'later cuts at C run',runs,'lemmings lost',lost,'longest landing',max.toFixed(0));
