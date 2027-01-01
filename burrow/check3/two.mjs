// two.mjs <level> <samples> <seed> [good]: random first job (or only first jobs that win: good), then every kind of random 2nd job, then outcome, then rescue
import {R,load,make,clone,out,cls} from './lib.mjs';
import {taps,toEnd,rescue,show} from './tree.mjs';
const L=load(process.argv[2]),N=+process.argv[3],rnd=R.createRandom(+process.argv[4]),good=process.argv[5]==='good',depth=+(process.argv[6]||1);
const s0=make(L),first=[];for(const a of taps(s0,{every:0.5,bin:6}))if(a.ok){if(good&&toEnd(clone(a.s)).home<8)continue;first.push(a);}
const n={};let c=0;
while(c<N){const a=first[Math.floor(rnd()*first.length)];
  const second=[...taps(a.s,{every:1,bin:10})].filter(b=>b.ok&&b.at.t>=a.at.t+1);if(!second.length){c++;continue;}
  for(let q=0;q<4;q++){const b=second[Math.floor(rnd()*second.length)];c++;
    const e=toEnd(clone(b.s));let k=cls(e);
    if(e.home<8){const r=rescue(b.s,depth,{every:1,bin:12});k+=r?' rescued':' NO RESCUE';if(!r)console.log(show(a.at),';',show(b.at),'->',e.home,'home',e.lost,'lost',[...new Set(e.deaths)].slice(0,3).join(' '),JSON.stringify(b.s.counts));}
    k=a.at.job+'+'+b.at.job+' '+k;n[k]=(n[k]||0)+1;}
}
for(const k in n)console.log(k,n[k]);
