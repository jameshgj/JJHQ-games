// 3. real levels: a Build at every place a walker can stand (every 1 unit, both ways, and every .25 within 5 of a brink), old rules against new, two followers, 12 s
import {V,load,game,lem,clone,draw} from './lib.mjs';
const [name,cap=1e9]=process.argv.slice(2);const L=await load(name);const W=L.level.size.w,H=L.level.size.h;const s0=game(V.rB,L);s0.spawned=10;s0.counts.build=9;const g=s0.grid,t={};const inc=k=>t[k]=(t[k]||0)+1;const ex=[];
function run(R,p){const s=clone(s0),b=lem(s,p.x,p.y,p.dir);let first=null;s.emit=(q,d)=>{if(q==='step'&&!first)first={...d};};if(!R.give(s,b,'build'))return {a:s.refusal.code};if(b.aim)return {a:'walks'};
 const fs=[lem(s,p.x,p.y,p.dir),lem(s,p.x,p.y,p.dir)];s.lems.splice(-2);let hole=0;const ic=s.grid.solid.slice();for(let T=0;T<12;T+=1/30){if(T>.9&&!s.lems.includes(fs[0]))s.lems.push(fs[0]);if(T>2.1&&!s.lems.includes(fs[1])&&fs[1].alive&&fs[1].state==='walk')s.lems.push(fs[1]);R.step(s,1/30);
  for(const f of fs){if(s.grid.stair[Math.floor(f.y+.5)*W+Math.floor(f.x)])f.on=1;if((f.state==='fall'||f.state==='dead')&&f.dir===p.dir&&!f.on&&!f.h&&first&&(p.dir>0?f.x<first.i1:f.x>first.i0)){f.h=1;hole++;}}}
 return {a:'T',first,hole,dead:fs.filter(f=>f.state==='dead').length};}
for(let j=20;j<H-2;j++)for(let i=8;i<W-8;i++){const c=j*W+i;if(!g.solid[c]||g.solid[c-W]||g.water[c-2*W])continue;let ok=true;for(let k=1;k<=17;k++)if(g.solid[c-k*W])ok=false;if(!ok)continue;
 for(const dir of [1,-1]){let br=false;for(let d=1;d<=5;d++){let fl=false;for(let k=-9;k<=9;k++)if(g.solid[(j+k)*W+i+d*dir])fl=true;if(!fl)br=true;}
  for(const fx of br?[.02,.25,.5,.75,.98]:(i%3?[]:[.37])){if(t.n>cap)break;const p={x:i+fx,y:j,dir};inc('n');if(br)inc('brink');const a=run(V.r0,p),b=run(V.rB,p);inc('new '+b.a);if(a.a!==b.a){inc(a.a+'>'+b.a);ex.push([a.a+'>'+b.a,p,a.hole,a.dead]);}
   if(a.hole)inc('old hole');if(b.hole){inc('NEW HOLE');ex.push(['hole',p]);}if(b.a==='T'){const near=dir>0?b.first?.i0:b.first?.i1;if(!b.first)inc('NO PIECE');else inc('back '+(Math.floor(p.x+3*dir)-near)*dir);if(a.a==='T'){if(b.dead>a.dead){inc('loses more');ex.push(['loses more',p,a.hole,a.dead,b.dead]);}if(b.dead<a.dead)inc('loses fewer');}}}}}
console.log(name,JSON.stringify(t));for(const e of ex.slice(0,6))console.log('  ',JSON.stringify(e));
