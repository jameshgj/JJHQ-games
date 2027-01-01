// Claim 3. Random Builds within 6 units of every edge over water or a drop. Gap at the foot by my own reckoning; followers walked by the game.
import {N,O,load,make,clone,empty,lem,draw,DT,rng,any,ground,twig,wet,hash} from './h.mjs';import {brinks,floors} from './places.mjs';
const names=process.argv[2].split(','),PER=+process.argv[3]||2000,SEED=+process.argv[4]||1,VERB=process.argv[5]==='v';
// gap: walking on from (x,y) by whole columns with any floor within 9 up or down; gap if a column before the piece's far end has none at all
function gap(s,x,y,dir,p){
  let at=[y];const start=Math.floor(x),far=dir>0?p.i1:p.i0;
  for(let i=start+dir;(far-i)*dir>=0;i+=dir){const nx=new Set();let turned=false;
    for(const h of at)for(let j=h-9;j<=h+9;j++){if(!any(s,i,j)||any(s,i,j-1))continue;let room=true;for(let k=1;k<=17;k++)if(ground(s,i,j-k))room=false;if(!room){if(j<=h)turned=true;continue;}if(wet(s,i,j-2)){continue;}nx.add(j);}
    for(const h of at)for(let k=1;k<=17;k++)if(ground(s,i,h-9-k+9))if(k>9)turned=true;
    if([...nx].some(j=>j===p.j0&&twig(s,i,j)&&i>=p.i0&&i<=p.i1))return null;      // on the piece
    if(!nx.size)return turned?null:{col:i,at:[...at]};
    at=[...nx];}
  return null;
}
function buried(s0,p,dir){ // near end of the piece: ground above it in the ORIGINAL ground
  const i=dir>0?p.i0:p.i1;return ground(s0,i,p.j0-1)?{col:i,row:p.j0}:null;
}
function run(R,L,x,y,dir,ids){
  const s=empty(R,L,[lem(0,x,y,dir)]);const before=clone(s);const b=s.lems[0];const ok=R.give(s,b,'build');
  if(!ok)return {ok,why:s.refusal.code,s};
  const c0=s.counts.build;let k=0;while(b.alive&&(b.state==='build'||b.aim)&&k++<1500)R.step(s,DT);
  const first=s.ev.steps[0];const r={ok,s,steps:s.ev.steps.length,first,back:s.counts.build>c0};
  if(first){r.gap=gap(s,x,y,dir,first);r.buried=buried(before,first,dir);}
  // followers: one at the builder's place, others 2, 5, 9 behind; each alone
  r.f=[];
  for(const off of [0,2,5,9]){const c=clone(s);const fx=x-dir*off;let fy=null;for(let q=-9;q<=9&&fy===null;q++)if(any(before,Math.floor(fx),y+q)&&!any(before,Math.floor(fx),y+q-1))fy=y+q;if(fy===null)continue;
    const f=lem(5,fx,fy,dir);c.lems=[f];let t=0,on=false,fell=null,minx=f.x;let st='walk';const path=[];
    while(t++<1200&&f.alive&&f.state!=='dead'&&f.state!=='exit'&&!c.over){R.step(c,DT);if(f.state!==st){path.push(f.state+'@'+f.x.toFixed(1)+','+f.y.toFixed(0));st=f.state;}
      if(first&&!on&&f.state==='walk'&&twig(c,Math.floor(f.x),Math.floor(f.y+.5))&&f.y<=first.j0+1)on=true;
      if(!on&&fell===null&&f.state==='fall'&&f.dir===dir&&first&&(f.x-(dir>0?first.i1:first.i0))*dir<=0)fell={x:f.x,y:f.y};
      if(f.dir!==dir&&on===false&&t>30)break;
      if(on&&(f.x-(dir>0?first.i1:first.i0))*dir>0)break;}
    r.f.push({off,on,fell,end:f.state,alive:f.alive&&f.state!=='dead',path:path.slice(0,5)});}
  return r;
}
let rnd=rng(SEED*7919+13);
for(const n of names){const L=load(n,{build:9});const s0=make(N,L);const E=brinks(s0);const F=new Map();for(const [i,j] of floors(s0))(F.get(i)||F.set(i,[]).get(i)).push(j);
  const T={tries:0,refusedNew:{},refusedOld:{},gapNew:0,gapOld:0,fellNew:0,fellOld:0,lostNew:0,lostOld:0,buriedNew:0,buriedOld:0,same:0,diff:0,noplace:0,givenback:0};const ex=[];
  while(T.tries<PER){const e=E[Math.floor(rnd()*E.length)];const off=rnd()*6;const x=e.dir>0?e.i+1-off-1e-6:e.i+off;const i=Math.floor(x);
    let y=null;for(const j of F.get(i)||[])if(Math.abs(j-e.j)<=12&&(y===null||Math.abs(j-e.j)<Math.abs(y-e.j)))y=j;if(y===null){T.noplace++;if(T.noplace>PER*5)break;continue;}
    const dir=rnd()<0.85?e.dir:-e.dir;T.tries++;
    const a=run(N,L,x,y,dir),b=run(O,L,x,y,dir);
    if(!a.ok)T.refusedNew[a.why]=(T.refusedNew[a.why]||0)+1;if(!b.ok)T.refusedOld[b.why]=(T.refusedOld[b.why]||0)+1;
    if(a.ok!==b.ok)ex.push(['REFUSAL DIFFERS',n,x.toFixed(2),y,dir,'new',a.ok?'ok':a.why,'old',b.ok?'ok '+b.steps+' pieces, gap '+JSON.stringify(b.gap):b.why].join(' '));
    if(a.back)T.givenback++;
    if(a.gap){T.gapNew++;ex.push(['GAP new',n,x.toFixed(2),y,dir,JSON.stringify(a.gap),JSON.stringify(a.first)].join(' '));}
    if(b.gap)T.gapOld++;
    const fa=a.f?.filter(q=>q.fell)||[],fb=b.f?.filter(q=>q.fell)||[];if(fa.length){T.fellNew++;ex.push(['FELL new',n,x.toFixed(2),y,dir,JSON.stringify(fa[0])].join(' '));}if(fb.length)T.fellOld++;
    if(a.f?.some(q=>q.fell&&!q.alive))T.lostNew++;if(b.f?.some(q=>q.fell&&!q.alive))T.lostOld++;
    if(a.buried){T.buriedNew++;if(!b.buried)ex.push(['BURIED new only',n,x.toFixed(2),y,dir,JSON.stringify(a.buried),JSON.stringify(a.first),JSON.stringify(b.first)].join(' '));}if(b.buried)T.buriedOld++;
    if(a.ok&&b.ok){if(hash(a.s)===hash(b.s))T.same++;else T.diff++;}
  }
  console.log(n,JSON.stringify(T));const kinds={};for(const q of ex){const k=q.split(' ').slice(0,2).join(' ');(kinds[k]??=[]).push(q);}for(const k in kinds){console.log('  ',k,kinds[k].length);for(const q of kinds[k].slice(0,VERB?40:6))console.log('      ',q);}
}
