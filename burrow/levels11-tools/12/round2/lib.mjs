import fs from 'node:fs';
import * as R from '/home/claude/work/critter/engine/rules.js';
export const {createGame,step,give,isSolid}=R;
const D=(process.env.D||'/home/claude/work/critter/levels/blue-ice')+'/';
export const level=JSON.parse(fs.readFileSync(D+'level.json'));
export const cells=new Uint8Array(fs.readFileSync(D+'mask.bin'));
export const DT=1/30, JOBS=['dig','tunnel','slant'];
export const P=[{n:'gap1',t:'gap',y:300,a:370,b:396},{n:'wall1',t:'wall',y:430,a:250,b:282,from:-1},{n:'gap2',t:'gap',y:430,a:152,b:178},
 {n:'wall2',t:'wall',y:560,a:262,b:294,from:1},{n:'gap3',t:'gap',y:560,a:356,b:382}];
export function clone(s){ const g=s.grid;
  return {...s, grid:{...g, solid:g.solid.slice(), dug:g.dug}, lems:s.lems.map(b=>({...b,aim:b.aim?{...b.aim}:null})), counts:{...s.counts}, seen:new Set(s.seen), emit:()=>{}}; }
export function fresh(j){ return createGame(j?{...level,jobs:{...level.jobs,...j}}:level,cells); }
export function open(s,k){ const p=P[k];
  if(p.t==='gap'){ for(let x=p.a;x<p.b;x++){ let f=true; for(let y=p.y;y<p.y+12&&f;y++) if(isSolid(s,x,y)) f=false; if(f) return true; } return false; }
  for(let x=p.a;x<p.b;x++) for(let y=p.y-17;y<p.y;y++) if(isSolid(s,x,y)) return false; return true; }
export const nOpen=(s)=>{let k=0; while(k<5&&open(s,k)) k++; return k;};
export const busy=(b)=>b.alive&&(b.aim||['dig','tunnel','slant'].includes(b.state));
export const anyBusy=(s)=>s.lems.some(busy);
export const settle=(s,t=40)=>{for(let i=0;i<t*30&&anyBusy(s)&&!s.over;i++) step(s,DT);};
export const walker=(b)=>b.alive&&b.state==='walk'&&!b.aim;
// own player: brings the level to an end from any state. Accepts a tap only if (on a copy) it really opens the next place.
export function finishWith(s,order){ s=clone(s); settle(s); let quiet=0;
  const used=[];
  while(!s.over&&quiet<110*30){ const k=nOpen(s);
    if(k===5){ step(s,DT); quiet++; if(s.time>3000) break; continue; }
    const p=P[k], js=(p.t==='wall'?['tunnel']:order).filter(j=>s.counts[j]>0);
    if(!js.length) return {ok:false,why:'no job for '+p.n,home:s.home,s};
    let did=false;
    if(quiet%3===0) for(const b of s.lems){ if(did||!walker(b)||Math.abs(b.y-p.y)>9) continue;
      if(p.t==='gap'?(b.x<p.a-9||b.x>p.b+9):((p.a-b.x)*p.from<-5&&(p.b-b.x)*p.from<-5||Math.sign((p.a+p.b)/2-b.x)!==b.dir)) continue;
      for(const j of js){ const c=clone(s); if(!give(c,c.lems[b.id],j)) continue; settle(c); if(nOpen(c)>k){ used.push(j[0]+'@'+Math.round(b.x)+(b.dir>0?'R':'L')); s=c; did=true; quiet=0; break; } } }
    if(!did){ step(s,DT); quiet++; } }
  return {ok:s.home===10,home:s.home,lost:s.lost,why:s.over?'':'timeout at '+nOpen(s),used,s}; }
export function canFinish(s){ let r=finishWith(s,['dig','slant']); if(!r.ok){ const q=finishWith(s,['slant','dig']); if(q.home>r.home) r=q; } return r; }
