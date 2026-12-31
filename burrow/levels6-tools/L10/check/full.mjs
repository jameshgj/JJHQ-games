// Whole level, own downstairs player: digs, tunnel, digs given to WHOEVER first walks at the place (not by id).
import {R,level,fresh,F,inn} from './lib.mjs';
const on=(b,y)=>b.state==='walk'&&Math.abs(b.y-y)<8;
// top: function(state) called each frame for the top-floor jobs. opts.release: 'end' sends guards walking when all others are below y 600
export function play(top,o={}){const s=o.state??fresh(),frame=o.frame??F,lim=o.limit??260,did=o.did??{};
 const steps=[['dig1','dig',b=>on(b,300)&&b.x>400&&b.x<420],['tunnel','tunnel',b=>on(b,440)&&b.dir<0&&b.x<=340&&b.x>328],
  ['dig2','dig',b=>on(b,440)&&b.x>140&&b.x<165],['dig3','dig',b=>on(b,574)&&b.x>215&&b.x<240]];
 while(!s.over&&s.time<lim){top&&top(s,did);
  for(const [k,j,w] of steps)if(!did[k]){const b=s.lems.find(b=>b.alive&&w(b));if(b&&R.give(s,b,j)){did[k]=+s.time.toFixed(2);if(k==='dig1')did.digger=b.id;}if(!o.any)break;}
  if(!o.noRelease&&s.spawned>=10&&did.dig3&&s.lems.every(l=>!l.alive||l.state==='guard'||l.y>600))
   for(const g of s.lems)if(g.alive&&g.state==='guard')R.release(s,g);
  R.step(s,frame);if(s.stuck&&!o.keep){
   // a player told "nobody can get anywhere": send the guards past the pool walking first, then the rest
   const g=s.lems.filter(l=>l.alive&&l.state==='guard'),far=g.filter(l=>l.x>250||l.y>320);if(!g.length)break;for(const l of far.length?far:g)R.release(s,l);}}
 return {home:s.home,lost:s.lost,t:+s.time.toFixed(1),over:s.over,stuck:s.stuck,did,deaths:s.deaths,s};}
