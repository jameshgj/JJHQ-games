// e: after a given opening, a Build by every walker at every place and time (both ways); what is left stranded?
// usage: node e.mjs <guard|noguard> <buildX> [from] [to]
import {R,level,make,clone,DT,until,run,end,kind,give,onFloor} from './l.mjs';
const mode=process.argv[2],bx=+process.argv[3],W=+(process.env.WATER||358);
const s=make();until(s,s=>s.lems[0]&&s.lems[0].x>=bx);if(!give(s,0,'build'))throw 'b';
let guarded=mode!=='guard';const seen=new Set();const rows=[];let n=0,refused=0,stuckSince=null;
while(!s.over&&s.time<60){
  if(!guarded){const g=s.lems.find(b=>b.id===1&&b.dir<0&&onFloor(b)&&b.x<=150);if(g&&give(s,1,'guard'))guarded=true;}
  if(guarded)for(const b of s.lems){if(!b.alive||b.state!=='walk')continue;const k=b.dir+','+Math.floor(b.x/3)+','+Math.round(b.y/8)+','+s.spawned+','+s.home+','+s.lost;
    if(seen.has(k))continue;seen.add(k);const c=clone(s);if(!give(c,b.id,'build')){refused++;continue;}n++;end(c,160);
    const alive=c.lems.filter(l=>l.alive).length;
    rows.push({x:Math.round(b.x),y:Math.round(b.y),dir:b.dir,t:+s.time.toFixed(1),home:c.home,lost:c.lost,alive});}
  R.step(s,DT);
  if(s.stuck){stuckSince??=s.time;if(s.time-stuckSince>5)break;}}
const h={};for(const r of rows)h[r.home]=(h[r.home]||0)+1;
const strand=rows.filter(r=>r.alive>0), bad=rows.filter(r=>r.home<8);
if(mode!=="guard"){const w=rows.filter(r=>r.home>=8);const q={};for(const r of w){const k=(r.dir>0?"R":"L")+" x"+Math.floor(r.x/20)*20+" home"+r.home;(q[k]??=[]).push(r.t);}console.log("no-guard wins:",w.length,JSON.stringify(Object.fromEntries(Object.entries(q).map(([k,v])=>[k,v.length+" t"+Math.min(...v)+"-"+Math.max(...v)]))));}
console.log(mode,'first build at',bx,': second builds taken',n,'refused',refused,'home counts',JSON.stringify(h),'with anyone stranded:',strand.length,'under 8:',bad.length);
const band=r=>(r.dir>0?'R':'L')+' x'+Math.floor(r.x/20)*20+' y'+Math.floor(r.y/12)*12;const g={};
for(const r of strand.length?strand:bad){const k=band(r);(g[k]??={n:0,ex:r}).n++;}
for(const k of Object.keys(g).sort())console.log('  ',k,g[k].n,'e.g.',JSON.stringify(g[k].ex));
