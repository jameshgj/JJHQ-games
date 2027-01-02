// Every "stuck" row of sweep.json, replayed as the sweep plays it; then finish with whatever jobs are left. All ten home?
import fs from 'node:fs';
let src=fs.readFileSync(new URL('nodead.mjs',import.meta.url),'utf8');
src=src.slice(0,src.indexOf('const result={}'));
src+=`
const script=(await import(dir+'demo.js')).default;
const rows=JSON.parse(fs.readFileSync('/home/claude/work/out/levels11/12/sweep.json')).filter(r=>r.cls==='stuck');
const out={};
for(const r of rows){
  const i=script.findIndex(a=>a.key===r.tap), s=createGame(level,cells); s.script={}; const sent={}; let moved=false;
  for(let f=0;f<30*200&&!s.stuck&&!s.over;f++){
    if(!moved && s.time>=r.t-0.05){ const b=s.lems.find(l=>l.alive&&l.state==='walk'&&!l.aim&&l.dir===r.dir&&Math.abs(l.x-r.x)<1.5&&Math.abs(l.y-r.y)<4); if(b&&give(s,b,r.job)) moved=true; }
    for(let n=0;n<script.length;n++){ const a=script[n]; if(n===i||sent[n]) continue; const b=s.lems.find(l=>l.alive&&a.when(l,s)); if(b&&give(s,b,a.job)) sent[n]=true; }
    step(s,1/30);
  }
  let m=0; while(m<PLACES.length&&PLACES[m].open(s)) m++;
  const ok=moved&&finishFrom(s,m);
  const k=r.tap+' '+(r.spare||''); out[k]??={rows:0,moved:0,finished:0}; out[k].rows++; if(moved) out[k].moved++; if(ok) out[k].finished++;
}
console.log(JSON.stringify(out,null,1));
`;
fs.writeFileSync(new URL('rows_run.mjs',import.meta.url),src);
await import('./rows_run.mjs');
