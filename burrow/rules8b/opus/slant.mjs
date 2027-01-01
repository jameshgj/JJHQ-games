// A Slant or a Dig given on a stair (any place on it, either way) and on a Tunnel's twig: how much ground does it take, old and new?
import {N,O,load,make,clone,empty,lem,DT,rng,any,ground,twig} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1];
const L=load(name,{build:20,tunnel:20,dig:20,slant:20});const rnd=rng(seed*49979687+5);const base=make(N,L);const F=floors(base,{x0:14,x1:L.level.size.w-15});
const nG=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c])n++;return n;};const nT=(s)=>{let n=0;const g=s.grid;for(let c=0;c<g.stair.length;c++)n+=g.stair[c];return n;};
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
function run(R,s,x,y,dir,job){const c=clone(s);c.lems=[lem(1,x,y,dir)];const b=c.lems[0],n0=c.counts[job],g0=nG(c),t0=nT(c);if(!R.give(c,b,job))return {k:'refused '+c.refusal.code};let n=0;while(n++<4000&&(b.aim||b.state===job||n<2))R.step(c,1/30);const d=g0-nG(c),q=t0-nT(c);return {k:c.counts[job]===n0?'given back':d<=10?'SPENT ON 1 TO 10 CELLS':d<60?'spent on 11 to 59 cells':'real work',d,q,end:b.state+'@'+b.x.toFixed(1)+','+b.y};}
let made=0;
while(made<tries){const [i,j]=F[Math.floor(rnd()*F.length)];const dir=rnd()<0.5?1:-1;const x=i+rnd();const s=empty(N,L,[lem(0,x,j,dir)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);const P=s.ev.steps;if(P.length<2)continue;
  let tw=null;if(rnd()<0.5){const e0=P.length;if(N.give(s,b,'tunnel')){k=0;while((b.state==='tunnel'||b.aim)&&k++<4000)N.step(s,1/30);tw=s.ev.steps[e0]||null;}}
  for(let m=0;m<4;m++){const p=tw&&m<2?tw:P[Math.floor(rnd()*P.length)];const px=p.i0+rnd()*(p.i1-p.i0+1);let y=null;for(let r=p.j0-9;r<=p.j0+4;r++)if(twig(s,Math.floor(px),r)&&!any(s,Math.floor(px),r-1)){y=r;break;}if(y===null)continue;const d2=rnd()<0.6?dir:-dir,job=rnd()<0.5?'slant':'dig';made++;
    const a=run(N,s,px,y,d2,job),o=run(O,s,px,y,d2,job);const where=p===tw?'on the twig':'on the stair';put(job+' '+where+': '+a.k+(a.q>0?' + stair cells':'')+(a.k===o.k?'':' (old '+o.k+')'),[name,'stair',x.toFixed(2)+','+j,dir,'| given at',px.toFixed(1)+','+y,'dir',d2,JSON.stringify(a),'old',JSON.stringify(o)].join(' '));}}
console.log(name,'seed',seed,'tried',made,JSON.stringify(H,null,1));for(const k in ex)if(/SPENT/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[5]||2))console.log('   ',e);}
