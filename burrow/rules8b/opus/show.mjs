// Show one made case: build at x,y ; tunnel given at px,py ; then a follower
import {N,O,clone,empty,lem,draw,ground,twig} from './h.mjs';import {makeLevel} from './mk.mjs';
const [seed,bx,by,px,py]=process.argv.slice(2,7).map(Number);const [x0,x1,y0,y1]=process.argv.slice(7,11).map(Number);
const L=makeLevel(seed);const s=empty(N,L,[lem(0,bx,by,1)]);const b=s.lems[0];console.log('build',N.give(s,b,'build'));let k=0;while((b.state==='build'||b.aim)&&k++<1500)N.step(s,1/30);
const c=clone(s);c.lems=[lem(1,px,py,1)];const q=c.lems[0];console.log('before the tunnel');console.log(draw(c,x0,x1,y0,y1,[{x:px,y:py}]));
const ok=N.give(c,q,'tunnel');console.log('tunnel',ok,ok?'':c.refusal.text,'aim',JSON.stringify(q.aim));let n=0;while(n++<5000&&(q.aim||q.state==='tunnel'||n<3))N.step(c,1/60);
console.log('after; tunneller',q.state,q.x.toFixed(1),q.y,c.say);console.log(draw(c,x0,x1,y0,y1,[{x:q.x,y:q.y}]));
c.lems=[lem(7,bx,by,1)];const w=c.lems[0];let st='walk';const t0=c.time;while(c.time<t0+60&&w.alive&&w.state!=='dead'){N.step(c,1/60);if(w.state!==st){console.log('follower',w.state,w.x.toFixed(1),w.y.toFixed(1),'through',w.through,'t',(c.time-t0).toFixed(1));st=w.state;}}console.log('follower at the end',w.state,w.x.toFixed(1),w.y,w.dir);
