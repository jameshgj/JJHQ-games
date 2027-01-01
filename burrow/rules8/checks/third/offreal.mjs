// real levels, NO stair: morning v snap6 for tunnel, dig, slant. node offreal.mjs level N seed
import {NEW,OLD,S2,clone,draw,W,H,load} from './rc/lib.mjs';import {follow,kind,makeReal,setLevel} from './rc/P.mjs';
const SN3=await import('/home/claude/work/out/rules8/snap3/critter/engine/rules.js');
const ten=['dig-down','stand-guard','soft-landing','turn-back','level1','up-and-over','hold-the-line','two-ways-down','long-way-round','home-before-dark'];
const go=(R,s0,b0,job)=>{const s=clone(s0),b=s.lems.find(l=>l.id===b0.id),n=s.counts[job],base=s.grid.solid.slice();const ok=R.give(s,b,job);if(!ok)return {k:'refused '+s.refusal.code,g:0};let k=0;while(k++<3000&&b.alive&&(b.aim||b.state===job))R.step(s,1/30);let g=0;for(let c=0;c<base.length;c++)if(base[c]&&!s.grid.solid[c])g++;return {k:s.counts[job]===n?'given back':'spent',g,h:s.grid.solid,s,base,x:b.x,y:b.y,st:b.state};};
const ALL={};let pics=0;
for(const l of ten){setLevel(l);let n=0;const T={};while(n<+process.argv[2]){const m=makeReal();if(!m||m.s.grid.stair.some(v=>v))continue;n++;for(const job of ['tunnel','dig','slant']){const o=go(OLD,m.s,m.b,job),w=go(NEW,m.s,m.b,job);const same=o.k===w.k&&o.g===w.g&&Math.abs((o.x??0)-(w.x??0))<1e-6;const k=job+(same?' same':`: ${o.k} ${o.g?o.g<190?'<190':o.g<400?'190-399':'400+':''} -> ${w.k} ${w.g?w.g<190?'<190':w.g<400?'190-399':'400+':''}`);T[k]=(T[k]||0)+1;ALL[k]=(ALL[k]||0)+1;if(!same&&!(o.g<190&&!w.g)&&pics++<4)console.log(l,k,o.g,w.g,'x',m.b.x,m.b.y,m.b.dir,'\n'+draw(o.s??w.s,Math.floor(m.b.x)-30,Math.floor(m.b.x)+30,m.b.y-24,m.b.y+14,[m.b],o.base??w.base).split('\n').filter((_,i)=>i%2).join('\n'));}}
 console.log(l,n,JSON.stringify(T));}
console.log('ALL',ALL);
