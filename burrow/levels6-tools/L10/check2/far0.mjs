// 2: Build at EVERY x 160..240 (lemming 0), Guard right, then no tap for 200 s. (a) never touched; (b) guard sent walking when "stuck"; (c) guard sent at 40 s.
// Reports losses, who does not get past x 308 / to the far floor, longest time in the dip. usage: far0.mjs fps
import {R,fresh} from './lib.mjs';import {mkTop} from './stairdig.mjs';import fs from 'node:fs';
const fps=+(process.argv[2]||30),rows=[];
for(let BX=160;BX<=240;BX++)for(const v of ['never','stuck','40s']){const s=fresh(),d={},top=mkTop(BX);const dip={};let maxdip=0,bx=null;
 while(!s.over&&s.time<200){top(s,d);if(d.b&&bx===null)bx=+s.lems[0].x.toFixed(1);if(v==='stuck'&&s.stuck||v==='40s'&&s.time>40)for(const g of s.lems)if(g.alive&&g.state==='guard')R.release(s,g);
  R.step(s,1/fps);for(const l of s.lems){if(l.alive&&l.x>276&&l.x<300&&l.y>288&&l.state==='walk'){dip[l.id]=(dip[l.id]||0)+1/fps;maxdip=Math.max(maxdip,dip[l.id]);}else dip[l.id]=0;}}
 const al=s.lems.filter(l=>l.alive);rows.push({BX,bx,v,lost:s.lost,deaths:s.deaths.slice(0,3),far:al.filter(l=>l.x>=308).length,guard:al.filter(l=>l.state==='guard').length,indip:al.filter(l=>l.x>276&&l.x<300&&l.y>288).length,onleft:al.filter(l=>l.x<276&&l.state!=='guard').length,maxdip:+maxdip.toFixed(1)});}
fs.writeFileSync(`far0_${fps}.json`,JSON.stringify(rows));const h={};for(const r of rows){const k=JSON.stringify({v:r.v,lost:r.lost,far:r.far,guard:r.guard,dip:r.indip,left:r.onleft});(h[k]??=[]).push(r.BX);}
for(const k in h)console.log(fps,k,h[k].length>8?h[k].length+' places '+h[k][0]+'..'+h[k].at(-1):h[k].join());console.log('longest in dip',Math.max(...rows.map(r=>r.maxdip)),JSON.stringify(rows.filter(r=>r.maxdip>5).slice(0,3)));
