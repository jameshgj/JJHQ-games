// a wrong first Build (lemming 0 at X, too early to reach over), guard on #1 by x 150: is there a second Build that saves it?
// how long is the band of such taps, and what does no second Build cost?
import {R,level,make,clone,DT,until,run,end,give,onFloor} from './l.mjs';
for(const X of [212,220,230,240,250,260,270,280]){const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=X);if(!give(s,0,'build'))continue;let g=false;
 const seen=new Set(),h={};let t0=1e9,t1=0,first=null;const alone=(()=>{const c=clone(s);let gg=false;while(!c.over&&c.time<120){if(!gg&&c.lems[1]&&c.lems[1].dir<0&&c.lems[1].x<=150)gg=give(c,1,'guard');R.step(c,DT);if(c.stuck||c.guardsOnly)break;}end(c);return c.home;})();
 while(!s.over&&s.time<40){if(!g){const b=s.lems[1];if(b&&b.dir<0&&onFloor(b)&&b.x<=150)g=give(s,1,'guard');}
  for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;const k=b.id+','+b.dir+','+Math.floor(b.x/6);if(seen.has(k))continue;seen.add(k);const t=s.time;
    const c=clone(s);if(!give(c,b.id,'build'))continue;let gg=g;while(!gg&&!c.over&&c.time<t+30){const q=c.lems[1];if(q&&q.alive&&q.dir<0&&onFloor(q)&&q.x<=150)gg=give(c,1,'guard');R.step(c,DT);}
    end(c,160);const v=c.home>=8?'W':'x';h[c.home]=(h[c.home]||0)+1;if(v==='W'){t0=Math.min(t0,t);t1=Math.max(t1,t);first??=`#${b.id} x${b.x.toFixed(0)} y${b.y.toFixed(0)}`;}}
  R.step(s,DT);}
 const w=Object.entries(h).filter(e=>+e[0]>=8).reduce((a,e)=>a+e[1],0),n=Object.values(h).reduce((a,b)=>a+b,0);
 console.log('first build x',X,'alone home',alone,'second builds winning',w+'/'+n,'from t',t0.toFixed(1),'to',t1.toFixed(1),'e.g.',first,JSON.stringify(h));}
