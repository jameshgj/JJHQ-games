// tree.mjs <level> <depth 1|2> : every first job at every walker/time; failures get a rescue search (1 more job, or 2)
import fs from 'node:fs';
import {R,load,make,clone,finishRun,out,cls,DT} from './lib.mjs';
export function toEnd(s,limit=300){ // play on with no more jobs; a stuck game releases its guards (the card says so), twice at most
  for(let k=0;k<3;k++){finishRun(s,{limit});const g=s.lems.filter(b=>b.alive&&b.state==='guard');if(!s.stuck||!g.length||s.over)break;if(k<2)for(const b of g)R.release(s,b);}
  return s;}
export const jobsOf=(s)=>R.JOB_KEYS.filter(k=>s.counts[k]>0);
// walk along a state; at each sample call f(state copy maker)
export function* taps(s0,{every=0.5,bin=6,extra=45,jobs=null,maxT=300,ids=null}={}){
  const s=clone(s0),seen=new Set();let next=s.time,stuckAt=null;
  while(!s.over&&s.time<maxT){
    if(s.time>=next){next+=every;
      for(const b of s.lems){if(!b.alive||['dead','exit','fall','build','dig','tunnel','slant'].includes(b.state)||(ids&&!ids(b,s)))continue;
        for(const j of (b.state==='guard'?['release']:jobs||jobsOf(s))){
          if(j!=='release'&&s.counts[j]<=0)continue;
          const k=j+b.dir+','+Math.floor(b.x/bin)+','+Math.round(b.y/12)+','+s.lost+','+s.home+','+s.spawned+(b.state)+(s.spawned<10?b.id:'');
          if(seen.has(k))continue;seen.add(k);
          const c=clone(s),cb=c.lems[b.id];
          const ok=j==='release'?R.release(c,cb):R.give(c,cb,j);
          yield {ok,why:c.refusal?.text,s:c,at:{job:j,id:b.id,x:Math.round(b.x),y:Math.round(b.y),dir:b.dir,t:+s.time.toFixed(2),lost:s.lost}};
        }}}
    R.step(s,DT);
    if(s.stuck){stuckAt??=s.time;if(s.time-stuckAt>extra)break;}
  }}
export function rescue(s0,depth,o={}){ // first way to pass with up to `depth` more jobs
  for(const n of taps(s0,o)){if(!n.ok)continue;const cc=clone(n.s);cc.fast=true;const e=toEnd(cc);if(e.home>=8)return [n.at,e.home];}
  if(depth>1)for(const n of taps(s0,{...o,every:1.5,bin:15})){if(!n.ok)continue;const r=rescue(n.s,depth-1,{...o,every:1,bin:10});if(r)return [n.at,...r];}
  return null;}
export const show=(a)=>`${a.job}#${a.id} x${a.x} y${a.y} ${a.dir>0?'R':'L'} t${a.t}`+(a.lost?` (lost ${a.lost})`:'');
if(process.argv[1].endsWith('tree.mjs')){
  const L=load(process.argv[2]),every=+(process.argv[3]||0.5),bin=+(process.argv[4]||6),rd=+(process.argv[5]||1);
  const s0=make(L),n={};const fails=[];let c=0;
  for(const a of taps(s0,{every,bin})){c++;
    if(!a.ok){n['refused '+a.at.job+': '+a.why]=(n['refused '+a.at.job+': '+a.why]||0)+1;continue;}
    const e=toEnd(clone(a.s)),k=a.at.job+' '+cls(e);n[k]=(n[k]||0)+1;
    if(e.home<8){const r=rescue(a.s,rd,{every:1,bin:12});const kk='   '+a.at.job+' '+cls(e)+(r?' rescued':' NO RESCUE');n[kk]=(n[kk]||0)+1;
      fails.push(show(a.at)+' -> '+cls(e)+' '+e.home+' home '+e.lost+' lost '+[...new Set(e.deaths)].slice(0,3).join(' ')+' | '+(r?r.map(z=>typeof z==='number'?z+' home':show(z)).join(' ; '):'NO RESCUE'));}}
  console.log(c,'taps');for(const k in n)console.log(k,n[k]);fs.writeFileSync('tree_'+L.name+'.txt',fails.join('\n'));
}
