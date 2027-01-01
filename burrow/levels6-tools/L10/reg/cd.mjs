// c: Build to lemming 0 at frame of x>=BX; Guard to the k-th lemming coming back at EVERY frame of its walk back (x<=BX.. lip), rest played to the end.
// d: first Guard on lemming 0 at every frame; second Guard on first one coming back; Build; release orders.
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const BXs=(process.argv[2]||'196').split(',').map(Number),every=+(process.argv[3]||1),tag=process.argv[4]||'c';
const sum=[],all=[];
for(const BX of BXs){
 const base=fresh();let built=false;const back=[];let fr=0;const res={};
 const guardable=(b)=>b.alive&&b.state==='walk'&&b.dir<0&&Math.abs(b.y-300)<14&&b.x<240;
 while(base.time<30&&base.lost<5&&back.length<=6){
  if(!built){const b=base.lems[0];if(b&&b.x>=BX&&b.state==='walk'){built=R.give(base,b,'build');if(!built)break;}}
  for(const b of base.lems)if(built&&b.id!==0&&guardable(b)&&!back.includes(b.id))back.push(b.id);
  if(built&&fr++%every===0)for(let k=0;k<Math.min(5,back.length);k++){const b=base.lems[back[k]];if(!guardable(b))continue;
    const s=clone(base);const x=b.x;if(!R.give(s,s.lems[b.id],'guard')){(res[k]??=[]).push({x,t:base.time,home:'refused'});continue;}
    const r=play(null,{state:s});(res[k]??=[]).push({x:+x.toFixed(2),t:+base.time.toFixed(2),home:r.home,stuck:r.stuck,over:r.over});}
  R.step(base,F);}
 for(const k in res){const o={BX,k:+k+1,id:back[k],n:res[k].length};
  // ranges of equal result
  let p=null;o.runs=[];for(const e of res[k]){const key=e.home+(e.stuck?'S':'')+(e.over?'':'!');if(!p||p.key!==key){p={key,x0:e.x,t0:e.t};o.runs.push(p);}p.x1=e.x;p.t1=e.t;p.n=(p.n||0)+1;}
  o.runs=o.runs.map(p=>`${p.key} x${p.x0}..${p.x1} t${p.t0}..${p.t1} n${p.n}`);sum.push(o);}
 all.push({BX,res});}
fs.writeFileSync(tag+'.json',JSON.stringify(all));fs.writeFileSync(tag+'.txt',sum.map(o=>`build x>=${o.BX} back#${o.k} id${o.id} n${o.n}: ${o.runs.join(' | ')}`).join('\n')+'\n');
