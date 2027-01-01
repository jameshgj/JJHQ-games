// one extra Dig, Tunnel or Slant to every walker on or near the solution's stair, at many moments
// node px.mjs <version> <level> <build x> <every s> ; prints each tap that loses more, or brings fewer home, than the same game without it
import {V,load,game,clone,DT} from './lib.mjs';
const [v,name,bx,every]=process.argv.slice(2);const R=V[v],L=await load(name),W=L.level.size.w,Y=L.level.spawn.y;
const script=L.script.map(a=>a.key==='build'?{...a,when:b=>b.id===0&&b.state==='walk'&&Math.abs(b.y-Y)<12&&b.dir>0&&b.x>=+bx&&b.x<+bx+10}:a);
const ice=s=>{let n=0;for(let c=0;c<s.grid.solid.length;c++)if(s.grid.solid[c]&&s.grid.hard[c])n++;return n;};
function tick(s){for(const a of script){if(s.script[a.key])continue;const b=s.lems.find(x=>x.alive&&(!a.release||x.state==='guard')&&a.when(x,s));if(b){const ok=a.release?R.release(s,b):R.give(s,b,a.job);if(ok)s.script[a.key]=true;break;}}
 R.step(s,DT);if(s.guardsOnly||s.stuck)for(const b of s.lems)if(b.alive&&b.state==='guard')R.release(s,b);}
function finish(s){let st=0;while(!s.over&&s.time<220){tick(s);if(s.stuck&&++st>300)break;}return s;}
const s0=game(R,L);s0.script={};const ICE=ice(s0);const base=finish(clone(s0));const s=clone(s0);let next=0;const t={base:base.home+'/'+base.lost,offered:0};const rows=[];
while(s.time<38&&!s.over){if(s.time>=next&&s.script.build){next=s.time+ +every;
  let i0=W,i1=0,top=1e9;for(let j=Y-60;j<Y+12;j++)for(let i=0;i<W;i++)if(s.grid.wood[j*W+i]){i0=Math.min(i0,i);i1=Math.max(i1,i);}
  for(const b of s.lems)if(b.alive&&b.state==='walk'&&!b.aim&&b.x>i0-30&&b.x<i1+30&&b.y<Y+14&&b.y>Y-60)for(const job of ['dig','tunnel','slant']){t.offered++;const c=clone(s);c.counts[job]++;const q=c.lems[b.id];
   const on=R.isStair(c,q.x,q.y+.5)?'stair':s.grid.wood[Math.floor(q.y+.5)*W+Math.floor(q.x)]?'wood':'ground';
   if(!R.give(c,q,job)){const k=job+' refused '+c.refusal.code;t[k]=(t[k]||0)+1;continue;}
   const k=job+' taken on '+on;t[k]=(t[k]||0)+1;finish(c);if(ice(c)<ICE)t['ICE CUT']=(t['ICE CUT']||0)+1;
   if(c.lost>base.lost){t[k+' LOSES']=(t[k+' LOSES']||0)+1;rows.push([+s.time.toFixed(2),b.id,+b.x.toFixed(2),b.y,b.dir,job,on,c.home+'/'+c.lost]);}
   else if(c.home<base.home){t[k+' strands']=(t[k+' strands']||0)+1;}}}
 tick(s);}
console.log(v,name,'build',bx,JSON.stringify(t));for(const r of rows.slice(0,400))console.log('  ',JSON.stringify(r));
