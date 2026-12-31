// e: the solution in play; at every STth frame every walking lemming is given one extra Dig, Tunnel or Build; then the solution goes on
// (whoever next walks at each solution place gets the job, if any is left). usage: e.mjs ST OFF
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
export const top=(s,did)=>{if(!did.b){const l=s.lems[0];if(l&&l.x>=196&&l.x<215&&l.state==='walk')if(R.give(s,l,'build'))did.b=1;}
 else if(!did.g){const l=s.lems.find(l=>l.alive&&l.dir<0&&l.state==='walk'&&l.x<146&&l.x>60&&Math.abs(l.y-300)<8);if(l&&R.give(s,l,'guard'))did.g=1;}};
if(process.argv[2]){const [ST,OFF]=process.argv.slice(2).map(Number);
const out=[];let k=0;const base=fresh(),did={};
// walk the solution by hand so that did is shared

const probe=(s)=>{if(k++%ST!==OFF)return;for(const b of s.lems)if(b.alive&&b.state==='walk')for(const j of ['dig','tunnel','build']){
  if(s.counts[j]<1)continue;const c=clone(s),d2={...did};if(!R.give(c,c.lems[b.id],j))continue;
  const r=play(top,{state:c,did:d2,limit:220});out.push({j,id:b.id,x:+b.x.toFixed(1),y:Math.round(b.y),d:b.dir,t:+s.time.toFixed(2),home:r.home,lost:r.lost,over:r.over,stuck:r.stuck,cnt:c.counts,deaths:r.deaths});}};
play((s,d)=>{top(s,d);probe(s);},{state:base,did});
fs.writeFileSync(`e_${ST}_${OFF}.json`,JSON.stringify(out));fs.writeFileSync(`e_${ST}_${OFF}.done`,'');
const h={};for(const o of out){const q=o.j+' home'+o.home+' lost'+o.lost+(o.over?'':' open')+(o.stuck?' stuck':'');h[q]=(h[q]||0)+1;}console.log(out.length,JSON.stringify(h,null,1));}
