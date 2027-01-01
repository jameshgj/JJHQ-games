// replay one extra tap: rep.mjs BX job id t  (Build at x>=BX to lemming 0, Guard right, then job to lemming id at the first frame >= t at which it is taken)
import {R} from './lib.mjs';import {play} from './full.mjs';import {mkTop} from './stairdig.mjs';
const [BX,job,id,t]=[+process.argv[2],process.argv[3],+process.argv[4],+process.argv[5]];const top=mkTop(BX);let done=0;
const r=play((s,d)=>{top(s,d);if(!done&&s.time>=t-1e-3){const l=s.lems[id],x=l.x,y=l.y,dr=l.dir;if(R.give(s,l,job)){done=1;console.log(job,'to',id,'x',x.toFixed(1),'y',y,dr>0?'right':'left','t',s.time.toFixed(2));}}});
console.log('home',r.home,'lost',r.lost,'over',r.over,'deaths',JSON.stringify(r.deaths.slice(0,9).map(d=>[d.t,d.x,d.how])),'left',JSON.stringify(r.s.counts));
