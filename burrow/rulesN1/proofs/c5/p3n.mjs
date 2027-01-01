// 3. natural walkers only: Build at every frame of the last 5 units, spawn shifted by fractions, three frame times
import {V,load,game,clone} from './lib.mjs';
const [name]=process.argv.slice(2);const L=await load(name);const out={};
for(const v of ['r0','rB']){const R=V[v];let n=0,lost=0,maxx=0,worst=[];for(const fr of [1/30,1/60,.05])for(let off=0;off<1;off+=.07){const s=game(R,L);s.script={build:true};let edge=null;
 const snaps=[];while(s.time<30){const l=s.lems[0];if(l&&!l.sh){l.x+=off;l.sh=1;}if(l&&(l.state!=='walk'||l.dir<0))break;if(l){snaps.push(clone(s));if(snaps.length>Math.ceil(5/24/fr))snaps.shift();}R.step(s,fr);}
 for(const c of snaps){const l=c.lems[0];if(l.turn>0||l.land>0)continue;if(!R.give(c,l,'build'))continue;n++;const x=l.x;maxx=Math.max(maxx,x);
  while(!c.over&&c.time<200&&!c.stuck){for(const q of L.script){if(c.script[q.key])continue;const g=c.lems.find(z=>z.alive&&(!q.release||z.state==='guard')&&q.when(z,c));if(g){if(q.release?R.release(c,g):R.give(c,g,q.job))c.script[q.key]=true;break;}}R.step(c,fr);if(c.guardsOnly)for(const g of c.lems)if(g.alive&&g.state==='guard')R.release(c,g);}
  if(c.home<10){lost++;worst.push(x.toFixed(2)+':'+c.home+'/'+c.lost);}}}
 console.log(name,v,'builds',n,'not ten home',lost,'furthest x',maxx.toFixed(2),worst.slice(0,8).join(' '));}
