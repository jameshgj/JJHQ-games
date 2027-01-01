// L8: first Dig at X1 (arg), then a Dig in the first cave at each X by the first walker there (either way), then the round-1 policy at 3 delays; if fail, every one more job then policy
import {R,load,make,clone,DT} from './lib.mjs';import {policy,L} from './w8.mjs';
const X1=+(process.argv[2]||232),step=+(process.argv[3]||1),lo=+(process.argv[4]||150),hi=+(process.argv[5]||330);
const s=make(L);while(!(s.lems[0]&&s.lems[0].x>=X1))R.step(s,DT);R.give(s,s.lems[0],'dig');const seen=new Set(),out=[];const t9=60;
while(s.time<t9&&!s.over){R.step(s,DT);for(const q of s.lems){if(q.state!=='walk'||q.y<420||q.y>450||q.x<lo||q.x>hi)continue;const k=q.dir+','+Math.floor(q.x/step);if(seen.has(k))continue;seen.add(k);const c=clone(s),b=c.lems[q.id];if(!R.give(c,b,'dig')){out.push([q.dir,q.x,'ref']);continue;}
 const hs=[1,8,25].map(d=>policy(c,d));const best=Math.max(...hs.map(h=>h.home));let ex='';let n=0,w=0;
 if(best<8){const t0=c.time;while(c.time<t0+40){for(let i=0;i<30;i++)R.step(c,DT);for(const z of c.lems)if(z.state==='walk')for(const j of ['tunnel','dig']){const f=clone(c);if(!R.give(f,f.lems[z.id],j))continue;n++;const h=policy(f,2).home;if(h>=8){w++;ex||=j+' x'+z.x.toFixed(0)+' y'+z.y.toFixed(0)+' '+z.dir+' t+'+(c.time-t0).toFixed(0);}}if(w>3)break;}}
 out.push([q.dir,q.x,hs.map(h=>h.home).join('/')+(best<8?` in cave ${hs[0].lems.filter(z=>z.alive&&z.y<450&&z.y>400&&z.x>300).length} rescues ${w}/${n} ${ex}`:'')]);}}
out.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);let p=null;for(const o of out){if(o[2]!==p){console.log(o[0]>0?'R':'L','x',o[1].toFixed(0),o[2]);p=o[2];}}
