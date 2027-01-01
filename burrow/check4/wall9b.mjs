// L9: exact positions of a second Build on the far bank, then every Tunnel tap for 30 s: any taken? any win?
import {R,load,make,clone,DT} from './lib.mjs';import {rest} from './rest.mjs';
const L=load('long-way-round');const iy=+(process.argv[2]||0);if(iy)for(let j=iy;j<340;j++)for(let i=356;i<394;i++)if(L.cells[j*480+i]&2)L.cells[j*480+i]&=~2;const s0=make(L);while(!(s0.lems[0]&&s0.lems[0].x>=196))R.step(s0,DT);R.give(s0,s0.lems[0],'build');let g=0;
while(!(s0.lems[0].x>=299&&s0.lems[0].y>355&&s0.lems[0].state==='walk')){R.step(s0,DT);if(!g){const b=s0.lems.find(b=>b.dir<0&&b.x<140);if(b)g=R.give(s0,b,'guard');}}
console.log('lands x',s0.lems[0].x.toFixed(1),s0.lems[0].y);let prev=null;
for(const dir of [1,-1])for(let X=302;X<=346;X+=0.5){const s=clone(s0),b=s.lems[0];b.x=X;b.y=360;b.dir=dir;b.turn=b.land=0;let k;if(!R.give(s,b,'build'))k=s.refusal.text;else{const t0=s.time;let ok=0,n=0,w=null;while(s.time<t0+30&&w===null){for(let i=0;i<12;i++)R.step(s,DT);for(const q of s.lems)if(q.state==='walk'&&q.x>270){const c=clone(s);n++;if(R.give(c,c.lems[q.id],'tunnel')){ok++;w=rest(c,L).home;}}}k=ok?'tunnel taken, home '+(w>=8?'8+':w):'NO TUNNEL TAKEN';}
 if(k!==prev){console.log('dir',dir,'x',X,k);prev=k;}}
