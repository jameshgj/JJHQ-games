// a good game under way; at every `every` s any job on any walker (one wrong tap); then the policy player, delay 1, answers. Also depth 1 rescue shown by best of variants
import {R,load,make,clone,DT} from './lib.mjs';import {play} from './pol.mjs';import {show} from './tree.mjs';
const L=load(process.argv[2]),every=+process.argv[3],bin=+(process.argv[4]||12),T1=+(process.argv[5]||60);
// record good game snapshots by replaying the policy log
const g=play(make(L),L,{delay:+(process.argv[6]||0)});const plan=g.log.filter(z=>!z.includes('REF')).map(z=>{const m=z.match(/([\d.]+) (\w+)#(\d+)/);return {t:+m[1],j:m[2],id:+m[3]};});console.log('good game',g.home,g.log.join(' ; '));
const s=make(L);let next=0.7;const seen=new Set(),rows={};
while(!s.over&&s.time<T1){
 if(s.time>=next){next+=every;for(const b of s.lems){if(!b.alive||!['walk','guard'].includes(b.state))continue;for(const j of b.state==='guard'?['release']:R.JOB_KEYS.filter(k=>s.counts[k]>0)){const k=j+b.dir+','+Math.floor(b.x/bin)+','+Math.round(b.y/12)+','+plan.filter(p=>p.t<s.time).length+(j==='release'?Math.floor(s.time/3):'');if(seen.has(k))continue;seen.add(k);
  const c=clone(s),cb=c.lems[b.id];const ok=j==='release'?R.release(c,cb):R.give(c,cb,j);const kk=j+(b.dir>0?' R':' L');rows[kk]??={};if(!ok){const w='ref: '+c.refusal.text;rows[kk][w]=(rows[kk][w]||0)+1;continue;}
  let m=null,first=null;for(const V of [{},{ground:1}])for(const look of [0.4,0.8]){const e=play(c,L,{delay:1,V,look});first??=e;if(!m||e.home>m.home)m=e;if(m.home>=8)break;}
  const q=m.home===10?'10':m.home>=8?'pass':'FAIL';rows[kk][q]=(rows[kk][q]||0)+1;if(q==='FAIL')console.log(show({job:j,id:b.id,x:Math.round(b.x),y:Math.round(b.y),dir:b.dir,t:+s.time.toFixed(1),lost:s.lost}),'->',m.home,'home',m.lost,'lost',m.stuck?'STUCK':'',[...new Set(m.deaths.map(d=>d.split(',')[0]))].join(' '),JSON.stringify(m.counts),'|',m.log.join(' ; ').slice(0,200));}}}
 for(const p of plan)if(!p.done&&s.time>=p.t-0.05){p.done=1;const b=s.lems[p.id];(p.j==='release'?R.release(s,b):R.give(s,b,p.j));}
 R.step(s,DT);}
console.log('replay home',s.home);for(const k in rows)console.log(k,JSON.stringify(rows[k]));
