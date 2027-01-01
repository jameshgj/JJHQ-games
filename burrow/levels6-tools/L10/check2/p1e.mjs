// 1: aimed search without a Guard: one Build + up to 4 Digs (and Tunnels) that ARE taken on the foot of the stair and on the stair. usage: p1d.mjs seed rounds
// A play = {who, bt, taps:[{t, id, j}]}; score = lemmings alive past the pool when the top floor is settled (45 s). Random starts, then hill climbing (small moves of the times/ids).
import {R,F} from './lib.mjs';import {start,across} from './top.mjs';import fs from 'node:fs';
const [seed,N,KEEP]=process.argv.slice(2).map(Number),rnd=R.createRandom(seed);let plays=0;const h={};let best={sc:-1};
function run(g){plays++;const s=start();let b=0;const taps=g.taps.map(t=>({...t}));let took=0;
 while(s.time<45&&!s.over&&!(s.spawned===10&&across(s)+s.lost===10)){
  if(!b&&s.time>=g.bt){const l=s.lems[g.who];if(l&&R.give(s,l,'build'))b=1;else if(s.time>g.bt+1)b=1;}
  for(const t of taps)if(!t.done&&s.time>=t.t){const l=s.lems[t.id];if(l&&l.alive&&l.state!=='dead'&&R.give(s,l,t.j)){t.done=1;took++;}else if(s.time>t.t+1.5)t.done=1;}
  R.step(s,F);}
 const sc=(KEEP&&s.counts.dig<KEEP)?0:across(s);h[sc]=(h[sc]||0)+1;if(sc>best.sc){best={sc,lost:s.lost,took,g:JSON.parse(JSON.stringify(g))};}
 return sc+took*.01-0.001*s.d.length+ (s.d.length?s.d.slice(0,8).reduce((a,d)=>a+d[0],0)/8*.02:1);}
const tap=()=>({t:.6+rnd()*18,id:Math.floor(rnd()*10),j:rnd()<.85?'dig':'tunnel'});
for(let i=0;i<N;i++){const who=rnd()<.6?0:1;let g={who,bt:.6+who*.9+rnd()*3.4,taps:Array.from({length:4+Math.floor(rnd()*2)},tap)},v=run(g);
 for(let k=0;k<60;k++){const m=JSON.parse(JSON.stringify(g));if(rnd()<.2)m.bt=Math.max(.6,m.bt+(rnd()-.5)*.5);const q=Math.floor(rnd()*m.taps.length);if(rnd()<.4)m.taps[q]=tap();else m.taps[q].t+=(rnd()-.5)*1.5;const w=run(m);if(w>=v){v=w;g=m;}}}
console.log('seed',seed,'plays',plays,'across hist',JSON.stringify(h),'best',JSON.stringify(best));fs.writeFileSync(`p1d_${seed}_${KEEP}.json`,JSON.stringify({plays,h,best}));fs.writeFileSync(`p1d_${seed}_${KEEP}.done`,'');
