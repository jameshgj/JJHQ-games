import {load,make,clone,DT} from './lib.mjs';
for(const [tag,p] of [['now','/home/claude/work/critter/engine/rules.js'],['before 2.5','/home/claude/work/out/rules6/before/rules.js']]){const R=await import(p);
const L=load('up-and-over');L.level={...L.level,jobs:{...L.level.jobs,tunnel:9,build:9}};const h={};const ex=[];
const g=(s)=>{let n=0;for(let i=0;i<s.grid.solid.length;i++)n+=s.grid.solid[i]&&!s.grid.stair[i];return n;};
for(let X=108;X<=200;X+=4){const s=R.createGame(L.level,L.cells,()=>{});s.deaths=[];s.maxDrop=0;while(!s.lems[0])R.step(s,DT);const b=s.lems[0];s.spawned=10;b.dir=-1;b.x=X;b.y=560;if(!R.give(s,b,'build'))continue;let k=0;while(b.state==='build'&&k++<2000)R.step(s,DT);
 for(let n=0;n<14;n++){if(b.state==='walk'&&b.dir<0&&b.y<556){const c=clone(s);const q=c.lems[0],g0=g(c),n0=c.counts.tunnel,at=[b.x.toFixed(1),b.y];const ok=R.give(c,q,'tunnel');let r;if(!ok)r='refused: '+c.refusal.text;else{for(let i=0;i<900&&(q.aim||q.state==='tunnel'||i<2);i++)R.step(c,DT);const dug=g0-g(c);r=c.counts.tunnel===n0?'given back':dug<200?'SPENT, under 200 cells dug':'tunnelled';if(dug<200&&c.counts.tunnel<n0)ex.push(at.join()+' dug '+dug);}h[r]=(h[r]||0)+1;}R.step(s,DT);}}
console.log(tag,JSON.stringify(h),ex.slice(0,6).join(' | '));}
