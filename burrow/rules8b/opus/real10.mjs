// Level 10 as its own solution plays it, both rules: a Tunnel tapped on the first lemming as it walks left on the second floor (ice, row 440), at each place from the first
import {N,O,load,make,clone,DT} from './h.mjs';import {pathToFileURL} from 'node:url';
const [name,y0,dir,job,keys]=[process.argv[2],+process.argv[3],+process.argv[4],process.argv[5],process.argv[6].split(',')];
const L=load(name);const script=(await import(pathToFileURL('/home/claude/work/out/rules8/game_after/levels/'+name+'/demo.js').href)).default;
for(const [tag,R] of [['new',N],['old',O]]){const s=make(R,L);const used=new Set();const ans={};let hits=[];
  while(!s.over&&s.time<160){for(const [i,a] of script.entries()){if(used.has(i)||!keys.includes(a.key))continue;const b=s.lems.find(x=>x.alive&&(!a.release||x.state==='guard')&&a.when(x,s));if(b){used.add(i);a.release?R.release(s,b):R.give(s,b,a.job);}}
    for(const b of s.lems)if(b.alive&&b.state==='walk'&&Math.abs(b.y-y0)<8&&b.dir===dir){const c=clone(s);const q=c.lems.find(l=>l.id===b.id);const ok=R.give(c,q,job);const k=ok?'taken':c.refusal.text;hits.push([b.id,+b.x.toFixed(1),b.y,k]);}
    R.step(s,DT);if(hits.length>4000)break;}
  const m={};for(const [id,x,y,k] of hits){(m[k]??=new Set()).add(Math.floor(x));}
  console.log(tag,name,'tries',hits.length);for(const k in m){const v=[...m[k]].sort((a,b)=>a-b);const r=[];let st=null,pv=null;for(const i of v){if(pv!==null&&i<=pv+1){pv=i;continue;}if(st!==null)r.push(st+'-'+pv);st=pv=i;}r.push(st+'-'+pv);console.log('   ',k,hits.filter(h=>h[3]===k).length,'x',r.join(' '));}}
