// L9: good game, then a Build by the first walker at X on the far side (276..355), facing right; then can anybody tunnel on? every Tunnel tap by any walker for 40 s; then every other job
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load('long-way-round');const s0=make(L);while(!(s0.lems[0]&&s0.lems[0].x>=196))R.step(s0,DT);R.give(s0,s0.lems[0],'build');let g=0;
while(!(s0.lems[0].x>=299&&s0.lems[0].y>355)){R.step(s0,DT);if(!g){const b=s0.lems.find(b=>b.dir<0&&b.x<140);if(b)g=R.give(s0,b,'guard');}}
for(let X=+(process.argv[3]||300);X<=+(process.argv[4]||356);X+=+(process.argv[2]||4)){const s=clone(s0);while(s.lems[0].x<X&&s.lems[0].dir>0)R.step(s,DT);while(s.lems[0].state!=="walk")R.step(s,DT);const b=s.lems[0];if(!R.give(s,b,'build')){console.log(X,s.refusal.text);continue;}
 const t0=s.time;const why={};let n=0,ok=0,win=0,ex='';const oth={};while(s.time<t0+45){for(let i=0;i<15;i++)R.step(s,DT);for(const q of s.lems)if(q.state==='walk'&&q.x>270)for(const j of ['tunnel','slant','build']){const c=clone(s);if(j==='build'){if(!R.give(c,c.lems[q.id],j))continue;}else if(!R.give(c,c.lems[q.id],j)){if(j==='tunnel'){why[c.refusal.text]=(why[c.refusal.text]||0)+1;n++;}continue;}
   if(j==='tunnel'){n++;ok++;}const e=rest(c,L);(oth[j]??=[0,0])[1]++;if(e.home>=8){oth[j][0]++;ex||=`${j} x${q.x.toFixed(0)} y${q.y.toFixed(0)} t+${(s.time-t0).toFixed(0)} ${q.dir}`;}}}
 console.log(X,b.x0??'','tunnel taken',ok+'/'+n,JSON.stringify(why),'then wins',JSON.stringify(oth),ex);}
