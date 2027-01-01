// Random plays without a Guard on the top floor. usage: f2.mjs <seed> <plays> <maxBuilds>
// Build 1 to a random one of lemmings 0..2 at a random time 0.6-8 s; then 1..6 further taps (Build, Dig, Tunnel) at random
// times over the next 20 s to a random walker (refused taps are retried on another walker for 1 s).
import {R,F} from './lib.mjs';import {start,cl,across} from './top.mjs';import fs from 'node:fs';
const [seed,N,MB]=process.argv.slice(2).map(Number);const rnd=R.createRandom(seed);
const hist={},flags=[];let taken=0;
for(let i=0;i<N;i++){const s=start();s.counts.build=MB;const log=[];
 const who=rnd()<.8?0:rnd()<.7?1:2,t1=.6+who*.9+rnd()*3.5;const taps=[];const m=1+Math.floor(rnd()*6);
 for(let k=0;k<m;k++)taps.push({t:t1+rnd()*20,j:['build','dig','tunnel','dig','tunnel','build'][Math.floor(rnd()*6)]});
 taps.sort((a,b)=>a.t-b.t);let b1=false;
 while(s.time<70&&s.lost<3&&!(s.spawned===10&&across(s)+s.lost===10&&!taps.length)){
  if(!b1&&s.time>=t1){const l=s.lems[who];b1=true;if(l&&R.give(s,l,'build'))log.push(['build',who,+l.x.toFixed(1),+s.time.toFixed(3)]);}
  if(taps.length&&s.time>=taps[0].t){const w=s.lems.filter(b=>b.alive&&b.state==='walk'&&b.x<300);const T=taps[0];
   if(w.length){const l=w[Math.floor(rnd()*w.length)],x=l.x,y=l.y,d=l.dir;if(R.give(s,l,T.j)){log.push([T.j,l.id,+x.toFixed(1),+y.toFixed(0),d,+s.time.toFixed(3)]);taken++;taps.shift();}}
   if(taps.length&&s.time>taps[0].t+1)taps.shift();}
  R.step(s,F);}
 hist[s.lost]=(hist[s.lost]||0)+1;
 if(s.lost<3)flags.push({lost:s.lost,across:across(s),t:+s.time.toFixed(1),log});}
fs.writeFileSync(`f2_${seed}_${MB}.json`,JSON.stringify(flags));fs.writeFileSync(`f2_${seed}_${MB}.done`,'');
console.log('seed',seed,'plays',N,'maxBuilds',MB,'taps taken',taken,'lost hist',JSON.stringify(hist),'flags',flags.length,'with one Build:',flags.filter(f=>f.log.filter(l=>l[0]==='build').length<2).length);
