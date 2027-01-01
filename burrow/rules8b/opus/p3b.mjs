// Claim 3, every place: a Build at every floor column (two fractions, both ways) on a level, old and new. Cells the same? If not: was there a gap? And what becomes of whoever follows?
import {N,O,load,make,clone,empty,lem,DT,rng,any,ground,twig,wet,hash} from './h.mjs';import {floors} from './places.mjs';
const name=process.argv[2];const L=load(name,{build:9});const s0=make(N,L);const F=floors(s0);const rnd=rng(77);
const build=(R,x,y,dir)=>{const s=empty(R,L,[lem(0,x,y,dir)]);const b=s.lems[0];if(!R.give(s,b,'build'))return {ok:false,why:s.refusal.code};let k=0;while(b.alive&&(b.state==='build'||b.aim)&&k++<1500)R.step(s,DT);return {ok:true,s};};
function fate(R,s,x,y,dir,off){const fx=x-dir*off;let fy=null;for(let q=0;q<=9&&fy===null;q++)for(const r of [q,-q])if(fy===null&&any(s0,Math.floor(fx),y+r)&&!any(s0,Math.floor(fx),y+r-1))fy=y+r;if(fy===null)return 'none';
  const c=clone(s);const f=lem(5,fx,fy,dir);c.lems=[f];const t0=c.time;let st='walk',path=[];while(c.time<t0+70&&f.alive&&f.state!=='dead'&&f.state!=='exit'){R.step(c,DT);if(f.state!==st){st=f.state;path.push(st+'@'+f.x.toFixed(0)+','+f.y.toFixed(0));}}
  if(f.state==='exit'||(!f.alive&&!c.ev.lost.length))return 'home';if(c.ev.lost.length)return 'dead '+c.ev.lost[0].how+' '+c.ev.lost[0].x.toFixed(0)+','+c.ev.lost[0].y.toFixed(0);return 'lives';}
const T={builds:0,refused:0,refusalDiffers:0,same:0,diff:0,worse:0,better:0,bothdie:0,bothlive:0};const worse=[];const noGap=[];
for(const [i,j] of F)for(const fr of [0.25,0.8])for(const dir of [1,-1]){const x=i+fr;T.builds++;const a=build(N,x,j,dir),b=build(O,x,j,dir);
  if(!a.ok||!b.ok){if(a.ok!==b.ok){T.refusalDiffers++;worse.push({x,j,dir,note:'refusal differs new '+(a.ok||a.why)+' old '+(b.ok||b.why)});}else T.refused++;continue;}
  if(hash(a.s)===hash(b.s)){T.same++;continue;}T.diff++;
  const pa=a.s.ev.steps,pb=b.s.ev.steps;if(pa.length!==pb.length||pa.slice(1).some((p,k)=>p.i0!==pb[k+1].i0||p.j0!==pb[k+1].j0||p.i1!==pb[k+1].i1))noGap.push('later pieces differ at '+x+','+j+' '+dir);
  const fa=fate(N,a.s,x,j,dir,0),fb=fate(O,b.s,x,j,dir,0);const da=fa.startsWith('dead'),db=fb.startsWith('dead');
  if(da&&!db){T.worse++;worse.push({x,j,dir,new:fa,old:fb});}else if(db&&!da)T.better++;else if(da)T.bothdie++;else T.bothlive++;}
console.log(name,JSON.stringify(T),'later pieces differ:',noGap.length,noGap.slice(0,3).join(' | '));
for(const w of worse){if(w.note){console.log('  ',JSON.stringify(w));continue;}
  // the OLD rules, a Build begun 3 to 6 further back on the same floor: what becomes of its follower?
  const r=[];for(const back of [3,4,5,6]){const bx=w.x-w.dir*back;let y=null;for(let q=0;q<=9&&y===null;q++)for(const e of [q,-q])if(y===null&&any(s0,Math.floor(bx),w.j+e)&&!any(s0,Math.floor(bx),w.j+e-1))y=w.j+e;
    if(y===null){r.push('no floor');continue;}const o=build(O,bx,y,w.dir);r.push(o.ok?fate(O,o.s,bx,y,w.dir,0):'refused '+o.why);}
  console.log('   WORSE',name,w.x+','+w.j,w.dir>0?'right':'left','| new follower',w.new,'| old follower',w.old,'| old rules, begun 3,4,5,6 back:',r.join('; '));}
