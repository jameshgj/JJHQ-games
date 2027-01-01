// the spare Tunnel given while the first is under way: every frame, every walking lemming; does it leave a wall?
import {R,F,clone,fresh} from './lib.mjs';import {play} from './full.mjs';import {top} from './e_top.mjs';
for(const fps of [30,60,50]){
const base=fresh(),did={};let n=0;const st=[],lead={};let first=null;
play((s,d)=>{top(s,d);if(!d.tunnel||s.time>d.tunnel+9)return;first??=s.lems.find(b=>b.state==='tunnel');
 for(const b of s.lems)if(b.alive&&b.state==='walk'&&b.y>430&&b.y<446){const c=clone(s);if(!R.give(c,c.lems[b.id],'tunnel'))continue;n++;
  const t=c.time;const x=b.x,fx=c.lems.find(l=>l.state==='tunnel'&&l.id!==b.id)?.x;let left=0;
  while(c.time<t+16)R.step(c,1/fps);
  // is there still a full-height wall anywhere between the two rooms?
  let wall=null;for(let x=280;x<330;x++){let k=0;for(let y=425;y<434;y++)k+=c.grid.solid[y*480+x];if(k>=9)wall=x;}
  const busy=c.lems.some(l=>l.state==='tunnel'||l.aim);
  if(wall!==null&&!busy)st.push([b.id,+x.toFixed(1),b.dir,'first at '+(fx?.toFixed(1)),'t'+t.toFixed(2),'wall x'+wall,'tunnels '+c.counts.tunnel]);}},{state:base,did,frame:1/fps,limit:45});
console.log(fps,'fps: taken',n,'left walled',st.length);for(const q of st.slice(0,14))console.log('  ',q.join(' '));}
