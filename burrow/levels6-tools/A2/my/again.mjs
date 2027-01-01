// wrong (too early) first Build by #0 at x; guard #1 by x 150; second Build to the SAME builder d seconds after its stair is finished
import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
for(const X of [212,225,240,255,270,278]){const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=X);give(s,0,'build');let g=false;
 const gd=()=>{const b=s.lems[1];if(!g&&b&&b.dir<0&&onFloor(b)&&b.x<=150)g=give(s,1,'guard');};
 until(s,()=>{gd();return s.lems[0].state!=='build';});const tf=s.time,out=[];
 while(s.lems[0].alive&&s.time<tf+8){const c=clone(s);if(give(c,0,'build')){let gg=g;while(!gg&&!c.over&&c.time<tf+30){const q=c.lems[1];if(q&&q.alive&&q.dir<0&&onFloor(q)&&q.x<=150)gg=give(c,1,'guard');R.step(c,DT);}end(c,160);out.push([+(s.time-tf).toFixed(1),c.home]);}
   for(let i=0;i<6;i++){gd();R.step(s,DT);}}
 const w=out.filter(o=>o[1]>=8);console.log('first build x',X,'stair done t',tf.toFixed(1),'; second Build to the builder wins',w.length?`from +${w[0][0]} s to +${w.at(-1)[0]} s, home ${Math.min(...w.map(o=>o[1]))}-${Math.max(...w.map(o=>o[1]))}`:'never',w.length!==out.length?`(of samples ${out.length}: ${out.length-w.length} lose)`:'');}
