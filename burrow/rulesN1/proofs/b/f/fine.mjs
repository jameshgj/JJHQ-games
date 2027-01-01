// first Build with lemming `who` placed at exact x (its own walk, nudged by <0.8 unit): home with ideal guard; prints runs
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const n=process.argv[2],[a,b,st,who,job]=[+process.argv[3],+process.argv[4],+process.argv[5],+(process.argv[6]||0)];const L=load(n);
let prev=null;const s0=make(L);while(!(s0.lems[who]&&s0.lems[who].x>=a-0.8))R.step(s0,DT);
let bad=0,tot=0;
for(let X=a;X<=b;X=+(X+st).toFixed(3)){while(s0.lems[who].x+0.8<X)R.step(s0,DT);const s=clone(s0);s.lems[who].x=X;const ok=R.give(s,s.lems[who],'build');let k;if(!ok)k=s.refusal.text;else{let c=s;while(c.time<60&&!c.over){R.step(c,DT);const q=c.lems.find(q=>q.alive&&q.state==='walk'&&q.dir<0&&q.x<150);if(q){R.give(c,q,'guard');break;}}const f=rest(c,L);k=f.home+' home '+[...new Set(f.deaths.map(d=>d.split(',')[0]))].join(' ')+(f.stuck?' stuck':'');tot++;if(f.home<8)bad++;}
 if(k!==prev){console.log('x',X,k);prev=k;}}
console.log('end',b,'bad',bad,'of',tot);
