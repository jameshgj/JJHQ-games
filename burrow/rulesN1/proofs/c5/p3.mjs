// 3. Builds at the brink in random worlds: r0 against rB, three followers
import {V,lem,clone,draw,DT} from './lib.mjs';import {world} from './world.mjs';
const [from=0,N=2000,show=3,filt='']=process.argv.slice(2);const t={};const inc=(k)=>t[k]=(t[k]||0)+1;const sh={};
function run(R,s0,p,fr){const s=clone(s0),b=lem(s,p.x,p.y,p.dir);const W=s.level.size.w;let first=null;s.emit=(q,d)=>{if(q==='step'&&!first)first={...d};};
 if(!R.give(s,b,'build'))return {ok:false,why:s.refusal.code,s};const fs=[1,2,3].map(i=>lem(s,p.x,p.y,p.dir,{hold:1.2+i*.9+ .13*i,v:24*(.9+.05*i)}));for(const f of fs)s.lems.splice(s.lems.indexOf(f),1);
 const fell=new Set();let snap=null;for(let T=0;T<30;T+=fr){for(const f of fs)if(T>=f.hold&&!s.lems.includes(f)&&f.alive&&f.state==='walk')s.lems.push(f);R.step(s,fr);if(first&&!snap)snap=clone(s);
  for(const f of fs)if(first&&f.dir===p.dir&&f.state==='fall'&&!f.seen){const d=(f.x-first.i0)*1;const before=p.dir>0?f.x<first.i1:f.x>first.i0;if(before&&!f.on)fell.add(f.id);f.seen=1;}
  for(const f of fs)if(s.grid.stair[Math.floor(f.y+.5)*W+Math.floor(f.x)])f.on=1;}
 return {ok:true,first,snap,s,b,fs,fell:fell.size,dead:fs.filter(f=>f.state==='dead').length,bd:b.state==='dead',n:b.q};}
for(let sd=+from;sd<+from+ +N;sd++){const w=world(sd+200000,{ice:.15}),W=w.W;
 // places: random, and the last units before each edge
 const ps=[];for(let u=0;u<3;u++)ps.push(w.place(6+w.q()*(W-14),w.q()<.5?1:-1));
 for(let u=0;u<5;u++){const p=w.place(6+w.q()*(W-14),w.q()<.5?1:-1);if(!p)continue;const l={...p};const s=clone(w.s),b=lem(s,p.x,p.y,p.dir);let last=null;for(let k=0;k<900;k++){if(b.state!=='walk'||b.dir!==p.dir)break;last={x:b.x,y:b.y,dir:b.dir};V.rB.step(s,DT/2);}
  if(b.state==='fall'||b.state==='dead'){const x=last.x;const s2=clone(w.s),c=lem(s2,p.x,p.y,p.dir);const back=w.q()*4;for(let k=0;k<900&&c.state==='walk'&&(x-c.x)*p.dir>back;k++)V.rB.step(s2,DT/4);if(c.state==='walk'&&!c.turn)ps.push({x:c.x,y:c.y,dir:p.dir,brink:1});}}
 for(const [u,p] of ps.entries()){if(!p)continue;const fr=[1/60,1/30,.05][u%3];const g=p.brink?'brink ':'any ';inc(g+'n');const a=run(V.r0,w.s,p,fr),b=run(V.rB,w.s,p,fr);const ks=[];
  if(a.ok!==b.ok)ks.push((a.ok?'taken':'R:'+a.why)+'>'+(b.ok?'taken':'R:'+b.why)+(a.ok?' (old: followers dead '+a.dead+', fell in hole '+a.fell+')':''));
  if(b.ok){inc(g+'taken');if(b.first){const near=p.dir>0?b.first.i0:b.first.i1,nr=Math.floor(p.x+3*p.dir),back=(nr-near)*p.dir;inc(g+'back '+back);if(back>0&&(near-Math.floor(p.x))*p.dir<=0)ks.push('UNDER ITS OWN FEET');
    for(let c=0;c<w.s.grid.solid.length;c++)if(w.s.grid.solid[c]&&!w.s.grid.stair[c]&&b.s.grid.stair[c]){ks.push('STAIR OVER GROUND');break;}
    if(a.ok&&a.first){const af=p.dir>0?a.first.i1:a.first.i0,bf=p.dir>0?b.first.i1:b.first.i0;if(af!==bf||a.first.j0!==b.first.j0)ks.push('FAR END MOVED');
     if(back===0){let d=0;for(let c=0;c<a.s.grid.solid.length;c++)if(a.s.grid.solid[c]!==b.s.grid.solid[c])d++;if(d)ks.push('back 0 but other ground');}}
   }else ks.push('SPENT, NO PIECE');
   if(b.fell)ks.push('FOLLOWER FALLS BEFORE STAIR');
   if(a.ok){if(b.dead>a.dead)ks.push('loses more');if(b.dead<a.dead)ks.push('loses fewer');if(b.bd&&!a.bd)ks.push('builder lost');if(a.fell)inc('old: follower fell in hole');}}
  for(const k of ks){const K=g+k;inc(K);if((!filt||K.includes(filt))&&(sh[K]=(sh[K]||0)+1)<=+show){console.log('---',K,'seed',sd,'u',u,JSON.stringify(p),'old',a.ok?[a.dead,a.n,a.fell]:a.why,'new',b.ok?[b.dead,b.n,b.fell]:b.why,b.first&&[b.first.i0,b.first.i1,b.first.j0]);console.log(draw(b.snap||w.s,Math.max(0,Math.floor(p.x)-24),Math.min(W-1,Math.floor(p.x)+24),p.y-22,p.y+12,[p]));}}}}
console.log(t);
