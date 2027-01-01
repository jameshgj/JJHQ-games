// 4: two QUICK taps of the same job on lemmings close together. The first tap is the solution's step (moved to every place it can be taken on that floor, every STth frame while that step is due),
// the second goes GAP frames later to each other walker within 40 units on the same floor. Then the solution goes on. usage: dbl.mjs BX ST fps
import {R,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import {mkTop} from './stairdig.mjs';import fs from 'node:fs';
const [BX,ST,fps]=process.argv.slice(2).map(Number);const F=1/fps,top=mkTop(BX);const GAPS=[0,3,8,15,25,45].map(g=>Math.round(g*fps/30));
const fl={dig1:['dig',300,b=>b.x>330],tunnel:['tunnel',440,b=>b.x>286&&b.dir<0],dig2:['dig',440,b=>b.x<286],dig3:['dig',574,b=>true]},ord=['dig1','tunnel','dig2','dig3'];
const out=[],h={};let n=0;
// for each step, hold the solution there for 14 s from the first moment it could be done, and try
for(let i=0;i<4;i++){const S=ord[i],[j,y,w]=fl[S];const base=fresh(),did={};did[S]='held';let since=null,k=0;
 const probe=(s,d)=>{const ready=s.lems.some(b=>b.alive&&b.state==='walk'&&Math.abs(b.y-y)<8&&w(b));if(!ready||(i&&!d[ord[i-1]]))return;since??=s.time;if(s.time>since+14||k++%ST)return;
  for(const b of s.lems)if(b.alive&&b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<8&&w(b)){const a=clone(s);const x1=b.x;if(!R.give(a,a.lems[b.id],j))continue;let fr=0;
   for(const G of GAPS){while(fr<G){R.step(a,F);fr++;}for(const q of a.lems)if(q.id!==b.id&&q.alive&&q.state==='walk'&&Math.abs(q.y-y)<12&&Math.abs(q.x-a.lems[b.id].x)<40){const c=clone(a);const x2=q.x,dd=q.dir;if(!R.give(c,c.lems[q.id],j))continue;n++;
     const d2={...d};d2[S]='x';const r=play(top,{state:c,did:d2,limit:260,frame:F});const key=[S,'home'+r.home,r.lost?'LOST'+r.lost:'',r.over?'':r.stuck?'stuck':'open'].filter(Boolean).join(' ');h[key]=(h[key]||0)+1;
     if(r.home<10)out.push({S,a:b.id,x1:+x1.toFixed(1),d1:b.dir,t:+s.time.toFixed(3),G,b:q.id,x2:+x2.toFixed(1),d2:dd,home:r.home,lost:r.lost,over:r.over,left:r.s.counts,at:r.s.lems.filter(l=>l.alive).map(l=>[l.id,l.state,Math.round(l.x),Math.round(l.y)]).slice(0,4)});}}}};
 play((s,d)=>{top(s,d);probe(s,d);},{state:base,did,limit:70,frame:F,keep:1});}
fs.writeFileSync(`dbl_${BX}_${fps}.json`,JSON.stringify(out));fs.writeFileSync(`dbl_${BX}_${fps}.done`,'');console.log('BX',BX,fps,'plays',n,JSON.stringify(h));
