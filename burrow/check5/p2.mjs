// 2. tunnels and slants in random worlds: r0 against r3
import {V,lem,clone,DT,draw,hash} from './lib.mjs';import {world} from './world.mjs';
const [A,B,from=0,N=3000,jobs='tunnel,slant',show=6]=process.argv.slice(2);const t={};const inc=(k)=>t[k]=(t[k]||0)+1;let shown={};
const cells=(s)=>s.grid.solid.reduce((a,v)=>a+v,0);
function run(R,s0,p,job,fr,foll){const s=clone(s0);const b=lem(s,p.x,p.y,p.dir);const ev=[];s.emit=(ty,d)=>{if(ty==='lost')ev.push('lost:'+d.how);if(ty==='digStopped')ev.push('stop:'+d.why);};
 const n0=cells(s),c0=s.counts[job];const ok=R.give(s,b,job);if(!ok)return {ok,why:s.refusal.code,s,b};let air=0,tl=0;
 const fs=foll?[1,2,3].map(i=>lem(s,p.x,p.y,p.dir,{hold:i*1.1})):[];const hx=fs.map(f=>f);for(const f of fs)s.lems.splice(s.lems.indexOf(f),1);
 let steps=0,ended=null;for(let T=0;T<32;T+=fr){for(const f of hx)if(f&&T>=f.hold&&!s.lems.includes(f)&&f.alive)s.lems.push(f);
  R.step(s,fr);if(b.state===job){tl+=fr;let fl=false;for(let k=-1;k<=11;k++)if(R.isSolid(s,b.x,b.y+k))fl=true;if(!fl)air++;}
  else if(tl&&!ended){ended={x:b.x,y:b.y,st:b.state,T};}}
 return {ok,ev,rem:n0-cells(s),spent:c0-s.counts[job],ended,air,s,b,dead:(b.state==='dead')+fs.filter(f=>f.state==='dead').length};}
for(let sd=+from;sd<+from+ +N;sd++){const w=world(sd);for(let u=0;u<4;u++){const p=w.place(6+w.q()*(w.W-14),w.q()<.5?1:-1);if(!p)continue;const fr=[1/60,1/30,.05,.037][u];
 for(const job of jobs.split(',')){const a=run(V[A],w.s,p,job,fr,true),b=run(V[B],w.s,p,job,fr,true);inc(job+' n');
  const key=(z)=>z.ok?'T':'R:'+z.why;let k=null;
  if(b.ok){inc(job+' '+B+' taken');if(b.air)k='AIR';if(b.spent&&!b.rem)k='SPENT0';}
  if(key(a)!==key(b))k=(k||'')+' ans '+key(a)+'>'+key(b);
  else if(a.ok&&(a.rem!==b.rem||hash(a.s,['solid'])!==hash(b.s,['solid'])))k=(k||'')+(b.rem>a.rem?' more':' less/other')+(b.dead>a.dead?' LOSES MORE':b.dead<a.dead?' loses fewer':'');
  else if(a.ok&&(a.dead!==b.dead||Math.abs(a.b.x-b.b.x)>1e-6))k=(k||'')+' moves differ';
  if(k){k=job+k;inc(k);if((shown[k]=(shown[k]||0)+1)<=+show){console.log('----',k,'seed',sd,'u',u,JSON.stringify(p),'fr',fr.toFixed(3),A,a.ok?[a.rem,a.ended&&[a.ended.x.toFixed(1),a.ended.y,a.ended.st],a.ev,a.dead]:a.why,B,b.ok?[b.rem,b.ended&&[b.ended.x.toFixed(1),b.ended.y,b.ended.st],b.ev,b.dead]:b.why);
   if(+show<4||shown[k]<=2)console.log(draw(w.s,Math.max(0,Math.floor(p.x)-(p.dir>0?8:40)),Math.min(w.W-1,Math.floor(p.x)+(p.dir>0?40:8)),p.y-26,p.y+14,[p]));}}
 }}}
console.log(t);
