// 7.3: a second Build by every walker on the far side (x>=WATER), every half unit, both ways; also on the stair over the far lip
import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
for(const bx of [286,300,315,330,345,355]){const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=bx);give(s,0,'build');let g=false;const seen=new Set(),h={};let ref=0,L=0,Rr=0;
 while(!s.over&&s.time<60){if(!g){const b=s.lems[1];if(b&&b.dir<0&&onFloor(b)&&b.x<=150)g=give(s,1,'guard');}
  if(g)for(const b of s.lems){if(!b.alive||b.state!=='walk'||b.x<400)continue;const k=b.dir+','+Math.floor(b.x*2)+','+Math.round(b.y/4);if(seen.has(k))continue;seen.add(k);
    const c=clone(s);if(!give(c,b.id,'build')){ref++;continue;}b.dir>0?Rr++:L++;end(c,160);h[c.home]=(h[c.home]||0)+1;}
  R.step(s,DT);}
 console.log('first build',bx,'far-side builds right',Rr,'left',L,'refused',ref,'home',JSON.stringify(h));}
