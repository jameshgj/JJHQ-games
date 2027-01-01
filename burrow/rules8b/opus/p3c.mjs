// Claim 3 on stairs: a second Build begun anywhere on a first stair, mostly near its ends. Any gap at its foot? Anything else changed?
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hash} from './h.mjs';import {floors} from './places.mjs';
const [name,tries,seed]=[process.argv[2],+process.argv[3]||300,+process.argv[4]||1];
const L=load(name,{build:20});const rnd=rng(seed*982451653+5);const base=make(N,L);const F=floors(base,{x0:14,x1:L.level.size.w-15});
const H={},ex={};const put=(k,s)=>{H[k]=(H[k]||0)+1;(ex[k]??=[]).push(s);};
function follow(R,s,x,y,dir,first){const c=clone(s);const f=lem(5,x,y,dir);c.lems=[f];let on=false,fell=null,t=0,st='walk';while(t++<900&&f.alive&&f.state!=='dead'){R.step(c,1/60);if(f.state==='walk'&&twig(c,Math.floor(f.x),Math.floor(f.y+.5))&&f.y<=first.j0+1&&f.x>=first.i0-1&&f.x<=first.i1+1){on=true;break;}if(f.state==='fall'){fell={x:+f.x.toFixed(1),y:+f.y.toFixed(1),through:f.through};break;}if(f.dir!==dir)break;}
  return {on,fell,turned:f.dir!==dir,end:f.state+'@'+f.x.toFixed(1)+','+f.y.toFixed(1)};}
let made=0;
while(made<tries){const [i,j]=F[Math.floor(rnd()*F.length)];const d1=rnd()<0.5?1:-1;const x=i+rnd();const s=empty(N,L,[lem(0,x,j,d1)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;const stop=rnd()<0.3?2+Math.floor(rnd()*9):99;while((b.state==='build'||b.aim)&&k++<1500){N.step(s,1/30);if(b.q>=stop){b.state='walk';break;}}
  const P=s.ev.steps;if(P.length<2)continue;
  for(let m=0;m<4&&made<tries;m++){const top=P.at(-1),foot=P[0];const r=rnd();let px;const end=d1>0?top.i1+1:top.i0;
    if(r<0.6)px=end-d1*rnd()*6;else if(r<0.75)px=(d1>0?foot.i0:foot.i1+1)+d1*rnd()*6;else{const p=P[Math.floor(rnd()*P.length)];px=p.i0+rnd()*(p.i1-p.i0+1);}
    px=Math.min(L.level.size.w-3,Math.max(3,px));let y=null;for(let q=top.j0-14;q<=foot.j0+4;q++)if(twig(s,Math.floor(px),q)&&!any(s,Math.floor(px),q-1)){y=q;break;}if(y===null)continue;let room=true;for(let q=1;q<=17;q++)if(ground(s,Math.floor(px),y-q))room=false;if(!room)continue;
    const d2=rnd()<0.7?d1:-d1;made++;const res=[];for(const R of [N,O]){const c=clone(s);c.lems=[lem(1,px,y,d2)];const q=c.lems[0];const e0=c.ev.steps.length;const ok=R.give(c,q,'build');if(!ok){res.push({ok,why:c.refusal.code});continue;}let n=0;while((q.state==='build'||q.aim)&&n++<1500)R.step(c,1/30);const first=c.ev.steps[e0];res.push({ok,n:c.ev.steps.length-e0,first,h:hash(c),fo:first?follow(R,c,px,y,d2,first):null});}
    const [a,o]=res;const at=name+' first stair '+x.toFixed(2)+','+j+' '+d1+' pieces '+P.length+' | second given at '+px.toFixed(2)+','+y+' dir '+d2;
    if(a.ok!==o.ok){put('ANSWER DIFFERS',at+' new '+JSON.stringify(a)+' old '+JSON.stringify(o));continue;}
    if(!a.ok){put('refused alike','');continue;}
    const kind=(a.h===o.h?'same cells':'other cells')+': old follower '+(o.fo?.on?'gets on':o.fo?.fell?'falls'+(o.fo.fell.through?' through':''):o.fo?.turned?'turned':'walks beneath')+', new '+(a.fo?.on?'gets on':a.fo?.fell?'falls'+(a.fo.fell.through?' through':''):a.fo?.turned?'turned':'walks beneath');
    put(kind,at+' new '+JSON.stringify(a)+' old '+JSON.stringify(o));
  }}
console.log(name,'seed',seed,'second builds',made,JSON.stringify(H));for(const k in ex)if(/new falls$|ANSWER|other cells: old follower gets on|new walks beneath/.test(k)){console.log('##',k,ex[k].length);for(const e of ex[k].slice(0,+process.argv[5]||3))console.log('   ',e);}
