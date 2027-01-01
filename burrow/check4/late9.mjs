import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const n=process.argv[2],[a,b,st]=process.argv.slice(3,6).map(Number);const L=load(n);const who=+(process.argv[6]||0);
// Build by lemming `who` at x; then: no guard; ideal guard on 1st back at x<=120
for(let X=a;X<=b;X+=st){const s=make(L);let g=0;while(!(s.lems[who]&&s.lems[who].x>=X)&&s.time<60&&s.lems[who]?.alive!==false)R.step(s,DT);
 if(!s.lems[who].alive){console.log(X,'dead');continue;}
 const ok=R.give(s,s.lems[who],'build');if(!ok){console.log(X,s.refusal.text);continue;}
 const e=rest(clone(s),L);const c=clone(s);let t=0;while(c.time<60&&!c.over){R.step(c,DT);const b=c.lems.find(b=>b.alive&&b.state==='walk'&&b.dir<0&&b.x<150);if(b){R.give(c,b,'guard');t=c.time;break;}}
 const f=rest(c,L);console.log(X,s.lems[who].x.toFixed(1),'noguard',e.home,e.stuck?'stuck':'',[...new Set(e.deaths)].slice(0,3).join(' '),'| guard',f.home,f.stuck?'stuck':'',[...new Set(f.deaths)].slice(0,3).join(' '),'t'+f.time.toFixed(0));}
