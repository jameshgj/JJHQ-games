import {R,load,make,clone,DT} from './lib.mjs';import {L} from './w8.mjs';import {show} from './tree.mjs';
// first Dig by the first lemming at X (dir R); second Dig by the same lemming at X2 (first time there after landing, either way); then nothing
const res={};
for(let X=162;X<=200;X+=3){const s=make(L);let b;while(true){R.step(s,DT);b=s.lems[0];if(b&&b.state==='walk'&&b.x>=X)break;}if(!R.give(s,b,'dig')){console.log(X,s.refusal.text);continue;}
 while(!(b.state==='walk'&&b.y>420&&b.y<446)&&s.time<40)R.step(s,DT);
 const line=[];const c0=clone(s);const seen=new Set();let n=0;
 while(s.time<45&&n<120){R.step(s,DT);if(b.state!=='walk'||b.land>0)continue;const k=b.dir+','+Math.floor(b.x/3);if(seen.has(k))continue;seen.add(k);n++;const c=clone(s);const ok=R.give(c,c.lems[0],'dig');if(!ok)continue;while(!c.over&&c.time<120)R.step(c,DT);if(c.lost)line.push((b.dir>0?'R':'L')+b.x.toFixed(0)+' t'+s.time.toFixed(0)+' lost'+c.lost);}
 console.log('dig1 x',X,'landed at',c0.lems[0].x.toFixed(0),'deadly second Digs:',line.join(', ')||'none');}
