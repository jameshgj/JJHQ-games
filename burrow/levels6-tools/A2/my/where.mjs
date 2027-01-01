// which second Builds answer a too-early first one: on the stair or the floor, which way, when
import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
for(const X of [212,240,270]){const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=X);give(s,0,'build');let g=false;const seen=new Set(),o={};
 while(!s.over&&s.time<30){if(!g){const b=s.lems[1];if(b&&b.dir<0&&onFloor(b)&&b.x<=150)g=give(s,1,'guard');}
  for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;const k=b.id+','+b.dir+','+Math.floor(b.x/4);if(seen.has(k))continue;seen.add(k);
   const c=clone(s);if(!give(c,b.id,'build'))continue;let gg=g;const t=s.time;while(!gg&&!c.over&&c.time<t+30){const q=c.lems[1];if(q&&q.alive&&q.dir<0&&onFloor(q)&&q.x<=150)gg=give(c,1,'guard');R.step(c,DT);}end(c,160);
   const onStair=R.isStair(s,b.x,b.y+0.5);const key=(onStair?'on the stair':'on the floor')+' '+(b.dir>0?'R':'L');(o[key]??={n:0,w:0,x:[],t:[]});o[key].n++;if(c.home>=8){o[key].w++;o[key].x.push(Math.round(b.x));o[key].t.push(+t.toFixed(1));}}
  R.step(s,DT);}
 for(const k in o){const v=o[k];console.log('first x',X,k,'wins',v.w+'/'+v.n,v.w?`x ${Math.min(...v.x)}..${Math.max(...v.x)} t ${Math.min(...v.t)}..${Math.max(...v.t)}`:'');}}
