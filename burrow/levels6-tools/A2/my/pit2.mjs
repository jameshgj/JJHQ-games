// one Dig at every half unit of the first cave's floor: does it open through, leave a step (<= 9), or a pit nobody can climb?
import fs from 'node:fs';
const R=await import('/home/claude/work/critter/engine/rules.js');
const d=process.argv[2]||'/home/claude/work/critter/levels/two-ways-down';
const level=JSON.parse(fs.readFileSync(d+'/level.json')),cells=new Uint8Array(fs.readFileSync(d+'/mask.bin'));
const out={};for(let x=323;x<=329;x+=1)for(const dir of [1,-1]){const s=R.createGame(level,cells);while(!s.lems.length)R.step(s,1/30);s.nextSpawn=1e9;const b=s.lems[0];
  let y=420;while(!R.isSolid(s,x,y))y++;const y0=y;b.x=x;b.y=y;b.dir=dir;
  if(!R.give(s,b,'dig'))continue;let n=0;while((b.state==='dig'||b.aim)&&n++<3000)R.step(s,1/30);for(let i=0;i<60;i++)R.step(s,1/30);
  if(x>=322)console.log('x',x,dir,'y0',y0,'end',b.x.toFixed(1),b.y.toFixed(1),b.state);let k;if(b.y>500)k='through';else{const depth=b.y-y0;if(depth<=9)k='step';else{k='pit';const y1=b.y;const at=b.x;
      // a second Dig from the pit floor, either way
      let out2=false;for(const d2 of [1,-1]){const c=s;b.dir=d2;if(R.give(c,b,'dig')){let m=0;while((b.state==='dig'||b.aim)&&m++<3000)R.step(c,1/30);for(let i=0;i<60;i++)R.step(c,1/30);if(b.y>500){out2=true;break;}}}
      k=out2?'pit, a second Dig goes through':'pit, no way on by Dig';}}
  (out[k]??=new Set()).add(x);}
for(const k in out){const a=[...out[k]].sort((p,q)=>p-q);const r=[];for(const x of a){const l=r.at(-1);if(l&&x-l[1]<=0.5)l[1]=x;else r.push([x,x]);}console.log(k,':',r.map(z=>z[0]+'-'+z[1]).join(', '));}
