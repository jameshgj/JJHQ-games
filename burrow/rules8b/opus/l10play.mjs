// Level 10 as its solution plays it: who loses what if the Tunnel is tapped at the first chance and, when refused, never again? (new rules, and the one-line cure)
import {N,O,load,make,DT} from './h.mjs';import {pathToFileURL} from 'node:url';
const C=await import('/home/claude/work/out/rules8/opus/cure/engine/rules.js');const L=load('home-before-dark');const script=(await import(pathToFileURL('/home/claude/work/out/rules8/game_after/levels/home-before-dark/demo.js').href)).default;
for(const [tag,R] of [['new',N],['cure',C],['old',O]]){const H={};for(let X=445;X>=318;X-=1){const s=make(R,L);const used=new Set();let k=null;while(!s.over&&s.time<60&&!k){for(const [i,a] of script.entries()){if(used.has(i)||a.key==='tunnel'||a.key==='dig2')continue;const b=s.lems.find(q=>q.alive&&(!a.release||q.state==='guard')&&a.when(q,s));if(b){used.add(i);a.release?R.release(s,b):R.give(s,b,a.job);}}
    const b=s.lems.find(q=>q.alive&&q.state==='walk'&&q.dir<0&&Math.abs(q.y-440)<8&&q.x<=X);if(b)k=R.give(s,b,'tunnel')?'taken':s.refusal.text;R.step(s,DT);}
    (H[k]??=[]).push(X);}
  console.log(tag,Object.entries(H).map(([k,v])=>k+': '+v.length+' of 128 (x '+Math.min(...v)+' to '+Math.max(...v)+')').join('; '));}
