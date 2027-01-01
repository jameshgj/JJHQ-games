// 5. Dig, Tunnel, Slant near stairs over ice and snow, random worlds: ice kept; same as the old rules on the same ground with the wood marks on ground wiped (oracle); the old rules for comparison
import {V,lem,clone,draw,DT} from './lib.mjs';import {world} from './world.mjs';
const [from=0,N=2000,show=2]=process.argv.slice(2);const t={};const inc=(k)=>t[k]=(t[k]||0)+1;const sh={};
function run(R,s0,p,job,fr){const s=clone(s0),b=lem(s,p.x,p.y,p.dir);let box=[];const ev=[];s.emit=(q,d)=>{if(q==='dug')box.push([d.i0,d.j0,d.i1,d.j1,b.state]);if(q==='digStopped')ev.push(d.why);};
 if(!R.give(s,b,job))return {a:s.refusal.code,s,ev};const near=b.state!=='walk';for(let T=0;T<25;T+=fr){R.step(s,fr);if(b.state==='dead')break;}return {a:near?'T':'walks',s,b,box,ev,left:s.counts[job]};}
for(let sd=+from;sd<+from+ +N;sd++){const w=world(sd+400000,{ice:.5,stairs:1+sd%3}),W=w.W,g=w.s.grid;
 for(let u=0;u<5;u++){let p=null;for(let k=0;k<40;k++){p=w.place(6+w.q()*(W-14),w.q()<.5?1:-1);if(!p)break;let nr=false;for(let j=p.y-25;j<p.y+14;j++)for(let i=Math.floor(p.x)-16;i<p.x+16;i++)if(g.wood[j*W+i])nr=true;if(nr)break;p=null;}if(!p)continue;
  const fr=[1/60,1/30,.05,.037,.1][u];const wiped=clone(w.s);for(let c=0;c<wiped.grid.wood.length;c++)if(!wiped.grid.stair[c])wiped.grid.wood[c]=0;
  for(const job of ['dig','tunnel','slant']){inc(job+' n');const b=run(V.rB,w.s,p,job,fr),o=run(V.rA,wiped,p,job,fr),a=run(V.rA,w.s,p,job,fr);const ks=[];
   const cut=(z)=>{let n=0;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&g.hard[c]&&!g.stair[c]&&!z.s.grid.solid[c])n++;return n;};
   inc(job+' '+(b.a==='T'||b.a==='walks'?'taken':'R:'+b.a));if(cut(b))ks.push('ICE CUT NEW');if(cut(a))inc(job+' ice cut old');
   if(b.a!==o.a||b.ev.join()!==o.ev.join())ks.push('not as oracle '+o.a+'/'+b.a);else for(let c=0;c<g.solid.length;c++)if(b.s.grid.solid[c]!==o.s.grid.solid[c]){ks.push('not as oracle, cells');break;}
   if(b.box?.length){let any=0;for(let c=0;c<g.solid.length;c++)if(g.solid[c]&&!g.stair[c]&&!b.s.grid.solid[c])any++;if(!any&&b.left<9)ks.push('SPENT NO GROUND');
     // R2: no stair cell left inside a main cut
     for(const q of b.box){if(q[4]==='walk'||q[4]==='fall')continue;let l=0;for(let j=Math.max(0,q[1]);j<=q[3];j++)for(let i=q[0];i<=q[2];i++)if(b.s.grid.stair[j*W+i])l++;if(l){inc(job+' stair left in a box (tidying keeps them)');break;}}}
   else if(b.a==='T'&&b.left<9&&!(job==='dig'&&b.ev.length))ks.push('SPENT, no cut '+b.ev);
   if(a.a!==b.a)inc(job+' changed '+a.a+'>'+b.a);
   if((a.a==='T'||a.a==='walks')&&(b.a!=='T'&&b.a!=='walks')&&!cut(a))ks.push('TAKEN WITHOUT CUTTING ICE, NOW REFUSED');
   for(const k0 of ks){const k=job+' '+k0;inc(k);if((sh[k]=(sh[k]||0)+1)<=+show){console.log('---',k,'seed',sd,'u',u,JSON.stringify(p),'A',a.a,a.ev.join(),'B',b.a,b.ev.join());console.log(draw(w.s,Math.max(0,Math.floor(p.x)-22),Math.min(W-1,Math.floor(p.x)+22),p.y-22,p.y+22,[p]));}}}}}
console.log(t);
