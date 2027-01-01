import {R,load,make,clone,DT} from './lib.mjs';import {L} from './w8.mjs';
// the player looks first: first Dig at time >=T by the first walker to cross X; second Dig in the chamber within 2.5x places; share that loses the level
const ice=+(process.argv[2]||0);if(ice)for(let j=446;j<470;j++)for(let i=ice;i<190;i++)L.cells[j*480+i]|=3;
for(const T of [20,45])for(const X of [166,172,178,184]){const s=make(L);let b;while(!b){const px=s.lems.map(q=>q.x);R.step(s,DT);if(s.time>=T)b=s.lems.find((q,i)=>px[i]!==undefined&&q.state==='walk'&&(px[i]-X)*(q.x-X)<=0&&px[i]!==q.x);if(s.time>120)break;}
 if(!b||!R.give(s,b,'dig')){console.log(T,X,s.refusal?.text);continue;}
 const t0=s.time,land={};let n=0,bad=0,im=0,imb=0,near=0,nearb=0,last=0,next=0;
 while(s.time<t0+45){R.step(s,DT);for(const q of s.lems)if(q.y>420&&q.y<446&&q.state==='walk')land[q.id]??=s.time;if(s.time<next)continue;next=s.time+1;
  for(const q of s.lems){if(q.state!=='walk'||q.y<420||q.y>446||q.x>200)continue;const c=clone(s);if(!R.give(c,c.lems[q.id],'dig'))continue;while(!c.over&&!c.hopeless&&c.time<s.time+35)R.step(c,DT);
   const f=c.lost>=3;n++;bad+=f;if(s.time-land[q.id]<=2){im++;imb+=f;}if(Math.abs(q.x-X)<=14){near++;nearb+=f;}if(f)last=s.time-t0;}}
 console.log('T',T,'dig1 x',X,'lost',bad+'/'+n,'within 2 s of landing',imb+'/'+im,'within 14 units of the first shaft',nearb+'/'+near,'last deadly tap',last.toFixed(0),'s after dig1');}
