// 2 and 4: one EXTRA Guard on every walking lemming at every STth frame after the solution's Build, solution then goes on (own player full.mjs, own release rules).
// modes: r2, r10 = the extra one sent walking 2 / 10 s later; stand = left until the game says stuck or all others are below; hold = all Digs held back to t 60, extra sent after 10 s;
// both = like stand but never sent before stuck and the SOLUTION's guard is sent first when stuck.
// usage: g.mjs BX ST area(near|all) modes
import {R,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import {mkTop} from './stairdig.mjs';import fs from 'node:fs';
const BX=+process.argv[2],ST=+process.argv[3],area=process.argv[4],modes=process.argv[5].split(',');
const top=mkTop(BX),base=fresh(),did={};let k=0,n=0;const h={},bad=[];const tmax=area==='near'?32:80;
play((s,d)=>{top(s,d);if(!d.b||s.time>tmax||k++%ST)return;for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;if(area==='near'&&!(b.x>225&&b.y<=303))continue;
 for(const m of modes){const c=clone(s);if(!R.give(c,c.lems[b.id],'guard'))continue;n++;const t0=c.time,E=b.id,dd={...d};let out=0;
  const hold=m==='hold';if(hold)for(const q of ['dig1'])dd[q]??='held';let given=0;
  const r=play((s,d2)=>{top(s,d2);const e=s.lems[E];if(hold&&d2.dig1==='held'&&s.time>60)delete d2.dig1;
    if(!out&&e.state==='guard'&&((m==='r2'&&s.time>=t0+2)||((m==='r10'||hold)&&s.time>=t0+10))){R.release(s,e);out=1;}
    if(s.stuck){const g=s.lems.filter(l=>l.alive&&l.state==='guard');const first=m==='both'?g.filter(l=>l.id!==E):g.filter(l=>l.id===E);
      if(d2.dig1==='held')delete d2.dig1;else if(first.length)for(const l of first)R.release(s,l);else if(g.length)for(const l of g)R.release(s,l);else s.time=999;}
  },{state:c,did:dd,limit:260,keep:1});
  const past=r.deaths.filter(q=>q.x>225&&q.x<300&&q.how==='water').length,shaft=r.deaths.filter(q=>q.x<60&&q.y>500).length,oth=r.lost-past-shaft;
  const q=[m,'home'+r.home,r.over?'':'STUCK',past?'POOL'+past:'',shaft?'shaft'+shaft:'',oth?'OTHER'+oth:''].filter(Boolean).join(' ');h[q]=(h[q]||0)+1;
  if(r.home<10)bad.push({BX,m,id:E,x:+b.x.toFixed(1),y:+b.y.toFixed(0),d:b.dir,t:+t0.toFixed(2),home:r.home,over:r.over,stuck:r.stuck,deaths:r.deaths});}}},{state:base,did,limit:tmax+1});
const f=`g_${BX}_${area}`;fs.writeFileSync(f+'.json',JSON.stringify(bad));fs.writeFileSync(f+'.done','');console.log('BX',BX,area,'plays',n,JSON.stringify(h));
