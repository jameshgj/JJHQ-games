// 2, oracle: a tunnel begun at once by the new rules on a thin floor or stair = the old rules' tunnel where that floor is filled in to 11 deep
import {V,lem,clone,draw} from './lib.mjs';import {world} from './world.mjs';
const [from=0,N=2000]=process.argv.slice(2);const t={};const inc=(k)=>t[k]=(t[k]||0)+1;let sh=0;
function go(R,s0,p,fr){const s=clone(s0),b=lem(s,p.x,p.y,p.dir);let why=null;if(!R.give(s,b,'tunnel'))return {a:s.refusal.code,s};if(b.state!=='tunnel')return {a:'walks',s};
 const ev=[];s.emit=(q,d)=>{if(q==='digStopped')ev.push(d.why);};for(let k=0;k<2000&&b.state==='tunnel';k++)R.step(s,fr);return {a:'T',s,x:+b.x.toFixed(6),ev:ev.join(),st:b.state};}
for(let sd=+from;sd<+from+ +N;sd++){const w=world(sd+50000),W=w.W;for(let u=0;u<6;u++){const p=w.place(6+w.q()*(W-14),w.q()<.5?1:-1);if(!p)continue;const fr=[1/60,1/30,.05,.037,.1,.02][u];
 const f=clone(w.s);let filled=0;for(let i=0;i<W;i++){let any=false;for(let k=0;k<=10;k++)if(f.grid.solid[(p.y+k)*W+i])any=true;if(any)for(let k=0;k<=10;k++){const c=(p.y+k)*W+i;if(!f.grid.solid[c]){f.grid.solid[c]=1;filled++;}}}
 if(!filled)continue;const n=go(V.r3,w.s,p,fr),o=go(V.r0,f,p,fr),c=go(V.r0,w.s,p,fr);inc('n');
 if(n.a!=='T'&&o.a!=='T'){inc('neither starts here');continue;}inc('starts');if(c.a!=='T')inc('  old did not start here');
 let d='';if(n.a!==o.a)d='answer '+o.a+' / '+n.a;else{let q=0;for(let j=0;j<p.y;j++)for(let i=0;i<W;i++)if(n.s.grid.solid[j*W+i]!==o.s.grid.solid[j*W+i])q++;if(q)d='cells';else if(n.x!==o.x||n.ev!==o.ev)d='end';else if(n.st!==o.st)d='state '+o.st+'/'+n.st;}
 inc('  '+(d||'equal'));if(d&&sh++<5){console.log('---',d,'seed',sd,'u',u,JSON.stringify(p),o.a,o.x,o.ev,'|',n.a,n.x,n.ev);console.log(draw(w.s,Math.max(0,Math.floor(p.x)-30),Math.min(W-1,Math.floor(p.x)+30),p.y-22,p.y+12,[p]));}}}
console.log(t);
