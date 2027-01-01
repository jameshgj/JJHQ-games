// L9: good game (first Build, guard, tunnel, slant withheld or given); second Build in the lower room by lemming w at X dir d; then any slant/tunnel tap that wins?
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load('long-way-round');const slantFirst=+(process.argv[2]||0);const s0=make(L);let g=0,t=0,b=0,sl=0;
const A=[];while(s0.time<60){R.step(s0,DT);const l0=s0.lems[0];if(!l0)continue;if(!b&&l0.x>=196)b=R.give(s0,l0,'build');if(!g){const q=s0.lems.find(b=>b.dir<0&&b.x<140);if(q)g=R.give(s0,q,'guard');}
 if(!t){const q=s0.lems.find(q=>q.state==='walk'&&q.dir>0&&q.x>=333&&q.y===360);if(q)t=R.give(s0,q,'tunnel');}
 if(slantFirst&&!sl&&t){const q=s0.lems.find(q=>q.state==='walk'&&q.dir<0&&Math.abs(q.y-470)<8&&q.x<420);if(q)sl=R.give(s0,q,'slant');}
 if(l0.y>440&&!sl||slantFirst&&sl&&s0.time%1<0.034)A.push(clone(s0));if(A.length>400)break;}
const seen=new Set();for(const s of A)for(const q of s.lems){if(q.state!=='walk'||q.y<430||q.y>480||q.x<300)continue;const k=q.dir+','+Math.floor(q.x/8);if(seen.has(k))continue;seen.add(k);const c=clone(s);if(!R.give(c,c.lems[q.id],'build')){console.log(k,q.x.toFixed(0),c.refusal.text);continue;}
 const t0=c.time;const w={},no={};let ex='';const e0=rest(clone(c),L);
 if(1)while(c.time<t0+60){for(let i=0;i<24;i++)R.step(c,DT);for(const z of c.lems)if(z.state==='walk'&&z.x>270&&z.y>400&&z.y<500)for(const j of ['slant','tunnel']){if(c.counts[j]<1)continue;const f=clone(c);if(!R.give(f,f.lems[z.id],j)){no[j+':'+f.refusal.text.slice(0,18)]=(no[j+':'+f.refusal.text.slice(0,18)]||0)+1;continue;}const h=rest(f,L).home;(w[j]??=[0,0])[1]++;if(h>=8){w[j][0]++;ex||=`${j} x${z.x.toFixed(0)} y${z.y.toFixed(0)} ${z.dir>0?'R':'L'} t+${(c.time-t0).toFixed(0)}`;}}if(ex&&Object.values(w).some(v=>v[0]>5))break;}
 console.log('build x',q.x.toFixed(0),'y',q.y.toFixed(0),q.dir>0?'R':'L','t',s.time.toFixed(0),'| with rest',e0.home,'| wins',JSON.stringify(w),ex,JSON.stringify(no));}
