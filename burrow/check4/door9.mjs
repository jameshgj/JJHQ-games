// L9: a spare Build in the door room by the first lemming(s) there at each x; then any one more job (tunnel, slant, guard, any walker, 40 s)
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load('long-way-round');const roof=+(process.argv[2]||0);if(roof)for(let j=510;j<roof;j++)for(let i=roof?106:0;i<(+process.argv[3]||190);i++)L.cells[j*480+i]|=1;
const s=make(L);let g=0,t=0,b=0,sl=0;let prev=null;const seen=new Set();
while(s.time<80&&!s.over){R.step(s,DT);const l0=s.lems[0];if(!l0)continue;if(!b&&l0.x>=196)b=R.give(s,l0,'build');if(!g){const q=s.lems.find(b=>b.dir<0&&b.x<140);if(q)g=R.give(s,q,'guard');}
 if(!t){const q=s.lems.find(q=>q.state==='walk'&&q.dir>0&&q.x>=333&&q.y===360);if(q)t=R.give(s,q,'tunnel');}
 if(!sl&&t){const q=s.lems.find(q=>q.state==='walk'&&q.dir<0&&Math.abs(q.y-470)<8&&q.x<420);if(q)sl=R.give(s,q,'slant');}
 for(const q of s.lems){if(q.state!=='walk'||q.y<560||q.x<60)continue;const k=q.dir+','+Math.floor(q.x/6);if(seen.has(k))continue;seen.add(k);const c=clone(s);if(!R.give(c,c.lems[q.id],'build')){console.log('x',q.x.toFixed(0),q.dir,c.refusal.text);continue;}const e=rest(clone(c),L);let ex='',n=0,w=0;
  if(e.home<8&&!roof){const t0=c.time;while(c.time<t0+30){for(let i=0;i<45;i++)R.step(c,DT);for(const z of c.lems)if(z.state==='walk'&&z.y>380)for(const j of ['slant','tunnel','guard']){const f=clone(c);if(!R.give(f,f.lems[z.id],j))continue;n++;const h=rest(f,L).home;if(h>=8){w++;ex||=j+' x'+z.x.toFixed(0)+' y'+z.y.toFixed(0);}}}}
  console.log('x',q.x.toFixed(0),q.dir>0?'R':'L','lem',q.id,'t',s.time.toFixed(0),'->',e.home,'home',e.stuck?'STUCK':'',e.home<8?`rescues ${w}/${n} ${ex}`:'');}}
