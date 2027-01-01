// How near is the slip? Guard on #1 at X, no Build yet: each time a left-walker passes the brink (x 238) after 16 s,
// is one walking RIGHT on the slope (x 200..236) within a fingertip (15 units)? And N2 at other frame rates.
import {play,brief} from './lib.mjs';
for(const X of [292,300,306]){const prev=new Map();let n=0,c=0;play([{job:'guard',id:0,x:X,dir:1}],{until:60,stopStuck:false,onStep:(s)=>{for(const b of s.lems){const w=prev.get(b.id);if(w!==undefined&&b.dir<0&&w>238&&b.x<=238&&s.time>16){n++;if(s.lems.some(o=>o.alive&&o.state==='walk'&&o.dir>0&&o.x<236&&o.x>200&&238-o.x<=15))c++;}prev.set(b.id,b.x);}}});console.log(`Guard ${X}: ${n} passings of the brink from 16 to 60 s, a right-walker on the slope within 15 units at ${c}`);}
for(const dt of [1/20,1/30,1/50,1/120,1/240])console.log('N2 at',Math.round(1/dt),'steps a second:',brief(play([{job:'guard',id:0,x:300,dir:1},{job:'build',id:2,x:224,dir:1}],{dt,until:110,stopStuck:false})));
