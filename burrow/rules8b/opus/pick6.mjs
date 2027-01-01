import {N,O,load,empty,lem,clone,twig,ground} from './h.mjs';
const L=load('up-and-over',{tunnel:9,build:9});const out=[];
for(let X=100;X<=230;X+=1){const s=empty(N,L,[lem(0,X+0.5,560,-1)]);const b=s.lems[0];if(!N.give(s,b,'build'))continue;let k=0;while((b.state==='build'||b.aim)&&k++<900)N.step(s,1/30);const p=s.ev.steps.at(-1);const e0=s.ev.steps.length;const c=clone(s);const ok=N.give(c,c.lems[0],'tunnel');let n=0;const q=c.lems[0];while((q.aim||q.state==='tunnel')&&n++<3000)N.step(c,1/30);const t=c.ev.steps[e0];
  const o=clone(s);const ok2=O.give(o,o.lems[0],'tunnel');out.push([X+0.5,e0,'end',p.i0,p.j0,ok?'twig '+(t?t.i0+'-'+t.i1+' at '+t.j0:'none'):c.refusal.code,'old '+(ok2?'taken':o.refusal.code)].join(' '));}
console.log(out.join('\n'));
