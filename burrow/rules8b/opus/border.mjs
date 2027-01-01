// The border rule: every place where the rules checked before (O) took a Tunnel on a stair, or on the way to one, and these (N) refuse it. Did those tunnels lead anyone anywhere? And what does N still take near a side?
import {N,O,load,make,clone,empty,lem,rng,any,ground,twig,draw} from './h.mjs';import {floors} from './places.mjs';
const [name,stepc]=[process.argv[2],+process.argv[3]||1];const L=load(name,{build:20,tunnel:20});const rnd=rng(4242);const base=make(N,L);const W=L.level.size.w,F=floors(base,{x0:5,x1:W-6}).filter((_,i)=>i%stepc===0);const T0=Date.now();
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};let stairs=0,tries=0,both=0;const walls=new Map(),thickTaken={};
const nG=(s)=>{let n=0;for(let c=0;c<s.grid.solid.length;c++)if(s.grid.solid[c]&&!s.grid.stair[c])n++;return n;};
for(const [i,j] of F)for(const dir of [1,-1]){if(Date.now()-T0>80000)break;const x=i+0.5;const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/20);const P=s.ev.steps;if(P.length<1)continue;stairs++;
  const spots=[[b.x,b.y,'top']];for(let m=0;m<2;m++){const p=P[Math.floor(rnd()*P.length)],px=p.i0+rnd()*(p.i1-p.i0+1);for(let r=p.j0-9;r<=p.j0+4;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){spots.push([px,r,'on the stair']);break;}}
  {const px=x-dir*rnd()*30;for(let r=-9;r<=9;r++)if(any(s,Math.floor(px),j+r)&&!any(s,Math.floor(px),j+r-1)){spots.push([px,j+r,'on the ground before']);break;}}
  for(const [px,py,where] of spots){tries++;const res=[];for(const R of [N,O]){const c=clone(s);c.lems=[lem(1,px,py,dir)];const ok=R.give(c,c.lems[0],'tunnel');res.push([ok,ok?null:c.refusal.code,c]);}
    const [n,o]=res;if(n[0]&&o[0]){both++;continue;}if(!n[0]&&!o[0]){if(n[1]!==o[1])put('both refuse, other words: '+o[1]+' -> '+n[1]+(where==='on the ground before'?' (on the ground before)':''),name+' '+px.toFixed(1)+','+py+' '+dir);continue;}
    if(n[0]&&!o[0]){put('NOW TAKES WHAT WAS REFUSED',[name,px.toFixed(1),py,dir,o[1]].join(' '));continue;}
    // before: taken; now: refused. Follow the old one to its end, then the band
    const c=o[2],q=c.lems[0],g0=nG(c),e0=c.ev.steps.length;let m=0;while(m++<4000&&(q.aim||q.state==='tunnel'||m<3))O.step(c,1/30);const stop=c.ev.stopped.at(-1);const end=[q.state,q.x,q.y],dug=g0-nG(c);const face=dir>0?W-q.x:q.x;
    // where can a follower and the tunneller get in the next 40 s, beyond the tunnel's end?
    const w=lem(7,x,j,dir);c.lems.push(w);const t0=c.time;let beyond=false,lost=0;while(c.time<t0+40&&!c.over){O.step(c,1/30);for(const l of c.lems)if(l.alive&&(l.x-end[1])*dir>10)beyond=true;}
    const kind='now refused '+n[1]+', '+where+': the old tunnel '+(stop?'stopped at the '+(stop.why==='edge'?'level\'s side':'ice or stone'):'ended by itself')+(end[0]==='fall'?', FELL OUT':'')+(beyond?', SOMEBODY GOT BEYOND IT':'');put(kind,[name,'stair from',x+','+j,dir,'given',px.toFixed(1)+','+py,'dug',dug,'ended',end[0]+'@'+end[1].toFixed(1)+','+end[2],'twigs',c.ev.steps.length-e0].join(' '));
  }}
console.log(name,'stairs',stairs,'tries',tries,'both take',both,JSON.stringify(H,null,1));for(const k in ex)if(/FELL|BEYOND|NOW TAKES|ended by itself|ice or stone/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,3))console.log('   ',e);}
