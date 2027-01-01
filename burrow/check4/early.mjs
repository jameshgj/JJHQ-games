// too-early first Build at X by lemming 0, guard on first back near gx, then EVERY second Build (any walker, any time)
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const n=process.argv[2],gx=+process.argv[3],y0=+process.argv[4],xs=process.argv[5].split(',').map(Number);const L=load(n);
for(const X of xs){const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=X))R.step(s,DT);if(!R.give(s,s.lems[0],'build'))continue;let gd=0,next=s.time+1,done=null,hop=null,d1=null;const rec=[];
 while(s.time<45&&!s.over){R.step(s,DT);if(!gd){const b=s.lems.find(b=>b.alive&&b.state==='walk'&&b.dir<0&&b.x<=gx);if(b){R.give(s,b,'guard');gd=s.time;}}
  if(done===null&&s.lems[0].state!=='build')done=s.time;if(s.lost&&d1===null)d1=s.time;if(s.hopeless&&hop===null){hop=s.time;break;}
  if(s.time<next||!gd)continue;next=s.time+0.25;
  for(const b of s.lems){if(b.state!=='walk')continue;const c=clone(s);if(!R.give(c,c.lems[b.id],'build')){rec.push({t:s.time,h:-1,b});continue;}const e=rest(c,L);rec.push({t:s.time,h:e.home,x:b.x,d:b.dir,y:b.y,stair:b.y<y0-4,first:!s.lems.some(o=>o!==b&&o.state==='walk'&&o.x>b.x),lost:s.lost});}}
 const f=(p)=>{const a=rec.filter(r=>r.h>=0&&p(r));return a.filter(r=>r.h>=8).length+'/'+a.length;};
 const byT={};for(const r of rec){if(r.h<0)continue;const k=Math.floor(r.t-done);(byT[k]??=[0,0])[1]++;if(r.h>=8)byT[k][0]++;}
 console.log(`X ${X} guard t${gd.toFixed(1)} stair done t${done?.toFixed(1)} first drown t${d1?.toFixed(1)} lost level t${hop?.toFixed(1)} | wins all ${f(()=>1)}  on stair ${f(r=>r.stair)} ground ${f(r=>!r.stair)} | front one ${f(r=>r.first)} | after done ${f(r=>r.t>=done)} after 1st drown ${f(r=>r.lost>0)}`);
 console.log('   by second from stair done:',Object.entries(byT).sort((a,b)=>a[0]-b[0]).map(([k,v])=>k+':'+v[0]+'/'+v[1]).join(' '));}
