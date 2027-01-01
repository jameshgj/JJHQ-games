// The slip as a finger makes it: first Build meant for a left-walker at the brink (x 238), it lands on one coming UP the slope within 15 units.
// Guard on #1 at every unit 286..312, every such moment from 16 to 60 s: how many lose three or more?
import {play} from './lib.mjs';
const edit=process.argv[2]||null;let all=0,bad=0,ex=null;const at={};
for(let X=286;X<=312;X++){const prev=new Map(),m=[];play([{job:'guard',id:0,x:X,dir:1}],{until:60,stopStuck:false,edit,onStep:(s)=>{for(const b of s.lems){const w=prev.get(b.id);
  if(w!==undefined&&b.dir<0&&w>238&&b.x<=238&&s.time>16){const o=s.lems.filter(o=>o.alive&&o.state==='walk'&&!(o.turn>0)&&o.dir>0&&o.x<236&&238-o.x<=15).sort((p,q)=>q.x-p.x)[0];if(o)m.push([s.time,o.id,b.id]);}prev.set(b.id,b.x);}}});
  for(const [t,id] of m){const r=play([{job:'guard',id:0,x:X,dir:1},{job:'build',id,t:t-1e-6}],{until:110,stopStuck:false,edit});all++;if(r.lost>=3){bad++;at[X]=(at[X]??0)+1;const g=r.given[1];ex??=`Guard #1 at ${r.given[0].x} (${r.given[0].t} s), Build #${g.id+1} x ${g.x} y ${g.y} ${g.dir>0?'right':'left'} at ${g.t} s: home ${r.home}, lost ${r.lost}`;}}}
console.log((edit??'as it is')+`: ${all} such slips, three or more lost in ${bad}`,JSON.stringify(at),'\n  '+(ex??''));
