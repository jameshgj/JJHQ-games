// The page's Level 7 scene again in the rules alone: Build at x 357.5 to the first, no Guard at all. Who is lost, and where?
import {N,O,load,make} from './h.mjs';const L=load('hold-the-line');
for(const [t,R] of [['new',N],['old',O]]){const s=make(R,L);let g=false;while(!s.over&&s.time<120){const b=s.lems[0];if(b&&!g&&b.x>=356.6){b.x=357.5;g=R.give(s,b,'build');}R.step(s,1/30);}console.log(t,'home',s.home,'lost',s.lost,JSON.stringify(s.ev.lost.map(q=>q.how+'@'+q.x.toFixed(0)+','+q.y.toFixed(0))));}
