// 4: extra or moved Dig/Tunnel to every walking lemming at every STth frame of the solution (Build x>=BX), all floors. usage: e4.mjs BX ST
import {R,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import {mkTop} from './stairdig.mjs';import fs from 'node:fs';
const [BX,ST]=process.argv.slice(2).map(Number);const top=mkTop(BX);
const stage=(j,b)=>{const y=b.y;if(j==='tunnel')return y>430&&y<446&&b.x>286&&b.dir<0?'tunnel':0;if(y>295&&y<310&&b.x>330)return 'dig1';if(y>430&&y<450&&b.x<286)return 'dig2';if(y>560&&y<580)return 'dig3';return 0;};
const out=[],base=fresh(),did={};let k=0,n=0;const h={};
play((s,d)=>{top(s,d);if(k++%ST||!d.b)return;for(const b of s.lems)if(b.alive&&b.state==='walk')for(const j of ['dig','tunnel']){if(s.counts[j]<1)continue;const S=stage(j,b);
 // two readings: the tap IS that step of the solution (moved), or it is a slip and the solution's own tap still follows (extra)
 const c0=clone(s);if(!R.give(c0,c0.lems[b.id],j))continue;for(const rd of S&&!d[S]?['moved','extra']:['extra']){const c=clone(s),d2={...d};R.give(c,c.lems[b.id],j);if(rd==='moved')d2[S]='x';n++;
  const r=play(top,{state:c,did:d2,limit:260});const q=[j,rd,'home'+r.home,r.lost?'LOST'+r.lost:'',r.over?'':r.stuck?'stuck':'open'].filter(Boolean).join(' ');h[q]=(h[q]||0)+1;
  if(r.home<10)out.push({j,rd,S,id:b.id,x:+b.x.toFixed(1),y:Math.round(b.y),d:b.dir,t:+s.time.toFixed(3),home:r.home,lost:r.lost,over:r.over,left:r.s.counts,deaths:r.deaths.slice(0,3)});}}},{state:base,did});
fs.writeFileSync(`e4_${BX}.json`,JSON.stringify(out));fs.writeFileSync(`e4_${BX}.done`,'');console.log('BX',BX,'plays',n,JSON.stringify(h));
