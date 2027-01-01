// Upper bound: Build to lemming 0 (or 1) at every 3rd frame, and Dig MASHED every frame on every walker on the top floor left of x 372 (which: all / only walking right / only left).
// free: digs never run out. paid: only taps that a trial on a copy shows are given back (cost nothing) - a real player could do these for ever.
import {R} from './lib.mjs';const F=1/(+process.argv[3]||30);import {start,cl,across} from './top.mjs';
const mode=process.argv[2];const res={};
for(const side of ['right','left','all'])for(const who of [0,1]){let best=[-1],hist={};for(let bt=.6+who*.9;bt<.6+who*.9+3.6;bt+=1/30){const s=start();let b=0;let taps=0;
 while(s.time<45&&!(s.spawned===10&&across(s)+s.lost===10)){if(!b&&s.time>=bt)b=R.give(s,s.lems[who],'build')||(s.time>bt+1);
  if(b)for(const l of s.lems)if(l.alive&&l.state==='walk'&&l.x<372&&l.y<=303&&(side==='all'||(l.dir>0)===(side==='right'))){
    if(mode==='free'){if(R.give(s,l,'dig'))taps++;s.counts.dig=4;}
    else {const q=cl(s);if(R.give(q,q.lems[l.id],'dig')){const c=q.counts.dig;for(let i=0;i<2;i++)R.step(q,F);if(q.counts.dig===c+1){R.give(s,l,'dig');taps++;}}}}
  R.step(s,F);}
 const a=across(s);hist[a]=(hist[a]||0)+1;if(a>best[0])best=[a,+bt.toFixed(1),taps,s.counts.dig];}
 console.log(mode,side,'build#'+who,'across hist',JSON.stringify(hist),'best',best.join());}
