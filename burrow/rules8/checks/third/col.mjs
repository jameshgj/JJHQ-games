// is the dry run's last column the real tunnel's? dry run of the place where the real tunnel really begins, forced
import * as I from './brk/instr/engine/rules.js';import {FORCE} from './rc/lib.mjs';import {follow} from './rc/P.mjs';import {make} from './M.mjs';
const T={},ex=[];let n=0;
for(let q=0;q<9000;q++){const m=make();if(!m)continue;const dt=[1/60,1/30,1/20,0.013,0.05+0.01*(q%3)][q%5];globalThis.LOG=null;const r=follow(I,m.s,m.b,dt);if(!r.ok||!r.g||r.ret||r.stop||r.pieces)continue;const L=globalThis.LOG;if(!L||L.why==='nine')continue;n++;const d=(Math.floor(r.x)-Math.floor(L.x))*m.b.dir;const at0=Math.abs(L.x-r.sx)<0.4;const k=L.why+(at0?' at first step':'')+' real-dry columns '+d;T[k]=(T[k]||0)+1;if(d&&L.why==='floor'&&ex.length<9)ex.push([m.note,dt.toFixed(3),'start',r.sx,'dry',L.x,'real',r.x,L.why]);}
console.log(n,T);for(const e of ex)console.log(e.join(' '));
