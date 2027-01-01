// how late may the first Dig be? Solution's Build and Guard; Dig 1 held back until T, then given to the first walker going right at x 372-450.
import {R,F,fresh} from './lib.mjs';import {play} from './full.mjs';import {top} from './e_top.mjs';
for(let T=16;T<=40;T+=2){let ok=0;const did={dig1:'later'};const r=play((s,d)=>{top(s,d);if(!ok&&s.time>=T){const l=s.lems.find(l=>l.alive&&l.state==='walk'&&Math.abs(l.y-300)<8&&l.x>372&&l.x<450);if(l&&R.give(s,l,'dig'))ok=s.time;}},{did});console.log('dig1 from',T,'given',ok.toFixed(1),'home',r.home,'lost',r.lost,r.deaths[0]?r.deaths[0].how+' x'+r.deaths[0].x:'');}
// the stair itself from the far side: height of the stair over the bank edge
const s=fresh(),d={};while(s.time<20){top(s,d);R.step(s,F);}for(const x of [262,270,276,280,290,300,310,313,316]){let y=240;while(!s.grid.solid[y*480+x])y++;let g=y;while(!(s.grid.solid[g*480+x]&&!s.grid.stair[g*480+x]))g++;console.log('x',x,'stair top',y,'ground',g);}
