import {R,load,make,clone,DT} from './lib.mjs';import {L} from './w8.mjs';
// first Dig by lemming D at X; second Dig by ANY lemming in the chamber at any place/time in the next 30 s; then nothing: who dies by falling
const from=+(process.argv[2]||160),to=+(process.argv[3]||200),D=+(process.argv[4]||0);
for(let X=from;X<=to;X+=3){const s=make(L);let b;while(true){R.step(s,DT);b=s.lems[D];if(b&&b.state==='walk'&&b.x>=X)break;}if(!R.give(s,b,'dig')){console.log(X,s.refusal.text);continue;}
 const h={};let tries=0,imm=0,immBad=0,next=0;const xs=new Set(),ts=new Set();const land={};
 while(s.time<60){R.step(s,DT);for(const q of s.lems)if(q.y>420&&q.y<446&&q.state==='walk')land[q.id]??=s.time;
  if(s.time<next)continue;next=s.time+0.5;
  for(const q of s.lems){if(q.state!=='walk'||q.y<420||q.y>446)continue;const c=clone(s);if(!R.give(c,c.lems[q.id],'dig'))continue;tries++;while(!c.over&&!c.hopeless&&c.time<s.time+40)R.step(c,DT);
   const bad=c.lost>=3;if(s.time-land[q.id]<=2){imm++;if(bad)immBad++;}
   if(bad){xs.add(Math.round(q.x));ts.add(Math.round(s.time));}h[bad?'lost level':c.lost?'some lost':'ok']=(h[bad?'lost level':c.lost?'some lost':'ok']||0)+1;}}
 console.log('dig1 x',X,JSON.stringify(h),'within 2 s of landing:',immBad+'/'+imm,'x',Math.min(...xs)+'..'+Math.max(...xs),'t',Math.min(...ts)+'..'+Math.max(...ts));}
