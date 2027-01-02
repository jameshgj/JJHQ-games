// every "stuck" row of sweep.json replayed as the sweep plays it; which decoy (if any) the moved job cut; then finished with the jobs left
import fs from 'node:fs';
import {level,fresh,step,give,isSolid,canFinish,DT} from './lib.mjs';
const script=(await import('/home/claude/work/critter/levels/blue-ice/demo.js')).default;
const DEC={A:[54,300,80,310],B:[76,458,108,560],C:[116,560,142,570]};
const solid=(s,[a,b,c,d])=>{let n=0; for(let y=b;y<d;y++) for(let x=a;x<c;x++) if(isSolid(s,x,y)) n++; return n;};
const full={}; { const s=fresh(); for(const q in DEC) full[q]=solid(s,DEC[q]); }
const rows=JSON.parse(fs.readFileSync('sweep.json')).filter(r=>r.cls==='stuck'), out={};
for(const r of rows){ const i=script.findIndex(a=>a.key===r.tap), s=fresh(), sent={}; let moved=false;
  for(let f=0;f<30*200&&!s.stuck&&!s.over;f++){
    if(!moved&&s.time>=r.t-0.05){ const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&l.dir===r.dir&&Math.abs(l.x-r.x)<1.5&&Math.abs(l.y-r.y)<4); if(b&&give(s,b,r.job)) moved=true; }
    for(let n=0;n<script.length;n++){ const a=script[n]; if(n===i||sent[n]) continue; const b=s.lems.find(l=>l.alive&&a.when(l,s)); if(b&&give(s,b,a.job)) sent[n]=true; }
    step(s,DT); }
  const at=Object.keys(DEC).filter(q=>solid(s,DEC[q])<full[q]).join('')||'none';
  const end=moved?canFinish(s):null;
  const way=!moved?'not replayed':end.home===10?'ten home':end.home>=8?'passes':'NO WAY';
  const k=`decoy cut: ${at.padEnd(4)} sweep says [${r.spare}]  replay: ${way}`; const o=out[k]??={rows:0,taps:new Set(),x:[999,0],y:new Set()}; o.rows++; o.taps.add(r.tap); o.x=[Math.min(o.x[0],Math.round(r.x)),Math.max(o.x[1],Math.round(r.x))]; o.y.add(r.y); }
console.log('stuck rows',rows.length);
for(const k of Object.keys(out).sort()){ const o=out[k]; console.log(k,'| rows',o.rows,'|',[...o.taps].join(','),'| lemming x',o.x.join('..'),'y',[...o.y].sort((a,b)=>a-b).join(',')); }
