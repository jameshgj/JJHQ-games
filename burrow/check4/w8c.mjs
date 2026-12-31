// Level 8: one wrong first job (any job, place, lemming) then the level's own three taps, begun only after a delay
import fs from 'node:fs';import {R,load,make,clone,cls,DT,ROOT} from './lib.mjs';import {taps,show} from './tree.mjs';
export const L=load('two-ways-down');for(let j=430;j<450;j++)for(let i=150;i<334;i++)if(L.cells[j*480+i]&1)L.cells[j*480+i]|=2;const on=(b,y,d=8)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<d;
export function policy(s0,delay,{limit=260}={}){const s=clone(s0),t0=s.time+delay,done={};const has=(b)=>1;
  // place-based and wide: dig anywhere good, retry while refused
  const st=[['d1','dig',b=>on(b,300)&&b.x>=170&&b.x<318],['d2','dig',b=>on(b,437)&&b.x>=32&&b.x<146],['t','tunnel',b=>on(b,581)&&b.dir>0&&b.x>=113&&b.x<190],['d3','dig',b=>on(b,580)&&b.x>225&&b.x<340]];
  // a layer already opened by the wrong job needs no second hole: seen by lemmings below
  let stk=0;while(!s.over&&!s.hopeless&&s.time<limit){
    if(s.time>=t0)for(const [k,j,w] of st){if(done[k])continue;
      const below={d1:b=>b.y>400&&b.x<345,d2:b=>b.y>540&&b.x<215,t:b=>b.x>250&&b.x<345&&b.y>560,d3:b=>b.y>690&&b.x<360}[k];
      if(s.lems.some(b=>b.alive&&below(b)&&b.state!=='fall')){done[k]=1;continue;}
      const b=s.lems.find(w);if(b&&s.lems.every(q=>!['dig','tunnel'].includes(q.state))&&R.give(s,b,j))done[k]=1;}
    R.step(s,DT);if(s.stuck&&s.time>t0+60)break;if(s.stuck&&++stk>1800)break;}
  return s;}
if(process.argv[1].endsWith('w8.mjs')){const s0=make(L);console.log('policy clean',policy(s0,0).home,policy(s0,10).home,policy(s0,30).home);
 const every=+(process.argv[2]||2),rows={};
 for(const a of taps(s0,{every,bin:15})){const j=a.at.job;if(!a.ok){(rows[j]??={}).refused=((rows[j]??={}).refused||0)+1;continue;}
  const res=[1,6,15,40].map(d=>policy(a.s,d).home);const k=res.map(h=>h>=8?'W':'x').join('');(rows[j]??={})[k]=(rows[j][k]||0)+1;if(k!=='WWWW')console.log(show(a.at),'delay 1/6/15/40 ->',res.join('/'),JSON.stringify([...new Set(policy(a.s,40).deaths)].slice(0,2)));}
 console.log(JSON.stringify(rows,null,1));}
