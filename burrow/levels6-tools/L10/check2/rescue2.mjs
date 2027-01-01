// for spare taps that ended stuck: can ONE further tap (Dig, Tunnel, Build, any walker, any 0.4 s of the next 24 s after stuck) still win?
import fs from 'node:fs';import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import {top} from './e.mjs';
const o=JSON.parse(fs.readFileSync('e2_3_1.json')).filter(r=>r.stuck&&(r.j==='tunnel'||r.j==='build'));
const pick={};for(const r of o){const k=r.j+r.y+Math.floor(r.x/5);(pick[k]??=[]).push(r);}
const cases=[];const bad=JSON.parse(fs.readFileSync('rescue.json')).filter(r=>r.best<8);for(const r of o)if(bad.some(q=>q.id===r.id&&q.t===r.t&&q.j===r.j))cases.push(r);
const base=fresh(),did={};const todo=new Map();for(const c of cases){const k=c.t;(todo.get(k)??todo.set(k,[]).get(k)).push(c);}
const out=[];
play((s,d)=>{top(s,d);for(const r of todo.get(+s.time.toFixed(2))||[]){const c=clone(s),d2={...d};const b=c.lems[r.id];if(Math.abs(b.x-r.x)>.2||!R.give(c,b,r.j))continue;
  const e=play(top,{state:c,did:d2,limit:220});if(!e.stuck){out.push({...r,note:'not stuck now, home '+e.home});continue;}
  let best=e.home,how=null,n=0;const w=e.s;const t0=w.time;let q=0;
  while(w.time<t0+24&&best<10&&!w.over){if(q++%12===0)for(const b of w.lems)if(b.alive&&b.state==='walk')for(const j of ['dig','tunnel','build']){if(w.counts[j]<1)continue;
     const z=clone(w);if(!R.give(z,z.lems[b.id],j))continue;n++;const f=play(top,{state:z,did:{...d2,...(j==='tunnel'?{tunnel:'r'}:{})},any:1,limit:w.time+130});if(f.home>best){best=f.home;how=[j,b.id,+b.x.toFixed(0),Math.round(b.y),b.dir,+w.time.toFixed(1)];}}
   R.step(w,F);}
  out.push({j:r.j,id:r.id,x:r.x,y:r.y,d:r.d,t:r.t,stuckAt:+t0.toFixed(1),homeThen:e.home,left:w.counts,best,how,tries:n});}},{state:base,did});
fs.writeFileSync('rescue2.json',JSON.stringify(out,null,0));fs.writeFileSync('rescue2.done','');
for(const r of out)console.log(r.note||'',r.j,'id',r.id,'x',r.x,'y',r.y,'d',r.d,'t',r.t,'home then',r.homeThen,'best',r.best,JSON.stringify(r.how),r.tries);
