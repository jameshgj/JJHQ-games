// 1: random plays with every job but Guard, whole level, any walker anywhere, any time. usage: p1c.mjs seed plays
// Build to lemming 0/1/2/any at a random moment; up to 8 other random taps (Dig, Tunnel) over 40 s, half of them aimed at the solution's far places by full.mjs
// afterwards (the solution's digs go on by themselves). Cut only when 3 are lost (a pass is then impossible) or at 200 s.
import {R,F,fresh} from './lib.mjs';import {play} from './full.mjs';import fs from 'node:fs';
const [seed,N]=process.argv.slice(2).map(Number),rnd=R.createRandom(seed);const h={},lostAt={};let taken=0,built=0;const flags=[];
for(let i=0;i<N;i++){const s=fresh(),log=[];const who=rnd()<.7?0:rnd()<.6?1:rnd()<.5?2:Math.floor(rnd()*10),t1=.6+who*.9+rnd()*(who?5:3.4);
 const taps=[];for(let k=0,m=Math.floor(rnd()*9);k<m;k++)taps.push({t:rnd()*40,j:rnd()<.5?'dig':'tunnel'});taps.sort((a,b)=>a.t-b.t);let b1=0;
 const mash=rnd()<.2;const auto=rnd()<.5;const did=auto?{}:{dig1:'x',tunnel:'x',dig2:'x',dig3:'x'};
 while(!s.over&&s.time<200&&s.lost<3){
  if(!b1&&s.time>=t1){const l=s.lems[who];if(l&&l.alive&&R.give(s,l,'build')){built++;log.push(['build',who,+l.x.toFixed(1),l.dir,+s.time.toFixed(2)]);b1=1;}else if(s.time>t1+3)b1=1;}
  if(taps.length&&s.time>=taps[0].t){const w=s.lems.filter(b=>b.alive&&b.state==='walk');if(w.length)for(const l of mash?w:[w[Math.floor(rnd()*w.length)]]){const x=l.x;if(taps.length&&R.give(s,l,taps[0].j)){taken++;log.push([taps[0].j,l.id,+x.toFixed(1),Math.round(l.y),l.dir,+s.time.toFixed(2)]);taps.shift();break;}}
   if(taps.length&&s.time>taps[0].t+(mash?20:1))taps.shift();}
  if(auto){const on=(b,y)=>b.state==='walk'&&!b.aim&&Math.abs(b.y-y)<8;for(const [k,j,w] of [['dig1','dig',b=>on(b,300)&&b.x>400&&b.x<420],['tunnel','tunnel',b=>on(b,440)&&b.dir<0&&b.x<=340&&b.x>328],['dig2','dig',b=>on(b,440)&&b.x>140&&b.x<165],['dig3','dig',b=>on(b,574)&&b.x>215&&b.x<240]])if(!did[k]){const b=s.lems.find(b=>b.alive&&w(b));if(b&&R.give(s,b,j))did[k]=1;}}
  R.step(s,F);if(s.stuck&&!taps.length)break;}
 const k=s.lost+(s.over?'over':'');h[k]=(h[k]||0)+1;if(s.lost<3)flags.push({i,home:s.home,lost:s.lost,over:s.over,t:s.time,log});}
fs.writeFileSync(`p1c_${seed}.json`,JSON.stringify(flags));console.log('seed',seed,'plays',N,'built',built,'other taps taken',taken,'lost',JSON.stringify(h),'flags',flags.length);fs.writeFileSync(`p1c_${seed}.done`,'');
