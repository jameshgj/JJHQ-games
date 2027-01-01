// First lemming, Slant R, no guard: what happens by x; then: does the best late recovery still pass?
import {play,at,top,brief} from './k.mjs';
const G=(id)=>({job:'guard',when:b=>top(b)&&b.dir>0&&b.x>=340});
for(let x=171;x<=300;x+=1){ const a={job:'slant',when:b=>b.id===0&&top(b)&&b.dir>0&&b.x>=x};
  const r=play([a],{limit:90}); const end=r.stops[0];
  // sensible reaction: guard on the next one that gets to x>=340, then slant L at 260 (or R at 100)
  const r2=play([a,G(),{job:'slant',any:true,when:b=>at(255,-1)(b)}]), r3=play([a,G(),{job:'slant',when:at(100,1)}]),r4=play([a,{job:'slant',when:at(100,1)}]);
  if(x<176||x>=270||x%10===0)console.log(x,r.log[0].ok?`alone: lost ${r.lost} pen ${r.left} stop ${end?end.x+','+end.y+' '+end.t+'s':'-'} first death ${r.dead[0]?.t??'-'}`:'ref '+r.log[0].code,`| +guard+L255: ${r2.home} | +guard+R100: ${r3.home} | +R100 only: ${r4.home}`);
}
